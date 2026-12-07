import { formatUnit } from '../utils/time';
import React from 'react';
import { Bot, Building2, Check, Clock, Lock, MapPinned, Rocket, Scale, ShieldAlert, Timer, Truck, Wrench } from 'lucide-react';
import {
  AUTO_DISPATCH_PRICES,
  AUTO_DISPATCH_WINDOW_SEC,
  autoDispatchSecondsLeft,
  getActiveAutoLevel,
  HQ_ROADSIDE_FEE,
  BRIBE_COOLDOWN_DAYS,
  BRIBE_COST,
  BRIBE_FINE,
  BRIBE_REPUTATION_SWING,
  getBribeCaughtChance,
  getCrashRecoveryShare,
  getAutoHalfOverhaulThreshold,
  getCurrentDay,
  isScandalActive,
  LAWYER_RETAINER_MAX_LEVEL,
  LAWYER_RETAINER_PRICES,
  SCANDAL_DAYS,
  SCANDAL_DEMAND_MULT,
  LAWSUIT_BASE_CHANCE,
  LEGAL_TIERS,
  MECHANIC_THRESHOLD_RANGE,
  getMechanicThreshold,
  MECHANIC_TIERS,
  calculateFleetAnnualTax,
  externalRepairHours,
  getCityOrNeutral,
  inHouseRepairHours,
  ROADSIDE_TIERS,
} from '../engine/simulation';
import { GpsTrackerPanel } from './GpsTrackerPanel';
import { FinancialManagerPanel } from './FinancialManagerPanel';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { AUTO_HALF_OVERHAUL_RANGE, CRASH_RECOVERY_DAYS, CRASH_RECOVERY_SHARE_PER_LEVEL, TOW_DELAY_HOURS, TOW_FEE_CITY_IDR, TOW_FEE_INTERCITY_IDR, MASTER_WORKSHOP_OVERHAUL_MULT, MECHANIC_MAX_LEVEL, LEGAL_ENTITIES, FM_RECOVERY_DAYS, FM_RECOVERY_SHARE_PER_LEVEL, getFmRecoveryShare } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import { CityEffects } from './HqSetupModal';
import { HqRelocationPanel } from './HqRelocationPanel';
import { InfoTip } from './InfoTip';
import { NoTranslate } from './NoTranslate';
import { showToast } from '../utils/toast';

const formatIDR = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

interface LevelInfo {
  level: 1 | 2 | 3 | 4;
  name: string;
  tagline: string;
  perks: string[];
}

const LEVELS: LevelInfo[] = [
  {
    level: 1,
    name: 'Basic dispatcher',
    tagline: 'Fast, but not careful.',
    perks: [
      'Sends the first free car that can take a booking.',
      'Needs condition 25%+ and fuel 20%+, nothing more.',
      'Ignores profit and car class: a pricier car may go on a cheap booking.',
    ],
  },
  {
    level: 2,
    name: 'Smart dispatcher',
    tagline: 'Matches the right car to the booking.',
    perks: [
      'Prefers a car of exactly the class asked for.',
      'Only sends cars with condition 40%+ and fuel 35%+.',
      'Free class upgrades only if you allow them below, and only when the booking pays enough for that car.',
    ],
  },
  {
    level: 3,
    name: 'Profit optimiser',
    tagline: 'Plays the numbers.',
    perks: [
      'Handles urgent bookings first, then the best-paying ones.',
      "Picks the car with the best profit after fuel and wear.",
      "Only sends an upgrade when the booking pays at least your chosen share (default 75%) of that car's usual daily rate.",
      "Answers rental extension requests: accepts offers at or above the car's usual daily rate, declines lower ones.",
    ],
  },
  {
    level: 4,
    name: 'VIP concierge',
    tagline: 'Never misses a VIP pickup.',
    perks: [
      'Everything Level 3 does.',
      'When the sending window of an accepted VIP job opens, it sends a qualifying car for you.',
      'Cars you marked Reserved are used first; if none qualifies, any other qualifying idle car goes.',
    ],
  },
];

const Switch: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${
      checked ? 'bg-sky-600' : 'bg-slate-700'
    }`}
  >
    <span
      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`}
    />
  </button>
);

export const UpgradesView: React.FC = () => {
  const upgrades = useGameStore((s) => s.upgrades);
  const cash = useBudget();
  const requests = useGameStore((s) => s.requests);
  const fleet = useGameStore((s) => s.fleet);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const speed = useGameStore((s) => s.speed);
  const buy = useGameStore((s) => s.buyAutoDispatchUpgrade);
  const setEnabled = useGameStore((s) => s.setAutoDispatchEnabled);
  const setMode = useGameStore((s) => s.setAutoDispatchMode);
  const setAllowUpgrade = useGameStore((s) => s.setAllowAutoClassUpgrade);
  const reject = useGameStore((s) => s.rejectAutoDispatch);
  const buyRoadside = useGameStore((s) => s.buyRoadsideUpgrade);
  const buyLegal = useGameStore((s) => s.buyLegalCounselUpgrade);
  const buyLawyer = useGameStore((s) => s.buyLawyerRetainerUpgrade);
  const bribe = useGameStore((s) => s.attemptReputationBribe);
  const lastBribeDay = useGameStore((s) => s.lastBribeDay);
  const scandalUntilDay = useGameStore((s) => s.scandalUntilDay);
  const buyMechanic = useGameStore((s) => s.buyMechanicUpgrade);
  const t = useT();
  const report = (res: { ok: boolean; error?: string }, okText: string, failText: string) =>
    showToast(res.ok ? 'ok' : 'err', res.ok ? okText : (res.error ?? failText));
  const hqCityId = useGameStore((s) => s.hqCityId);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const upgradeEntity = useGameStore((s) => s.upgradeLegalEntity);
  const setAutoRefuel = useGameStore((s) => s.setAutoRefuelEnabled);
  const setAutoRefuelSubsidized = useGameStore((s) => s.setAutoRefuelSubsidized);
  const setAutoRefuelSubsidizedDiesel = useGameStore((s) => s.setAutoRefuelSubsidizedDiesel);
  const setAutoRefuelOnlyNormal = useGameStore((s) => s.setAutoRefuelOnlyAtNormalPrice);
  const setAutoRepair = useGameStore((s) => s.setAutoRepairEnabled);
  const setRateRatio = useGameStore((s) => s.setClassUpgradeMinRateRatio);
  const setMechanicThreshold = useGameStore((s) => s.setMechanicThreshold);
  const setAutoHalfOverhaul = useGameStore((s) => s.setAutoHalfOverhaulEnabled);
  const setAutoHalfOverhaulThreshold = useGameStore((s) => s.setAutoHalfOverhaulThreshold);


  const owned = upgrades.autoDispatchLevel;
  const running = getActiveAutoLevel(upgrades);
  const next = owned < 4 ? ((owned + 1) as 1 | 2 | 3 | 4) : null;
  const nextInfo = next ? LEVELS[next - 1] : null;
  const price = next ? AUTO_DISPATCH_PRICES[next] : 0;
  const mode = upgrades.autoDispatchMode || owned;
  const queued = requests.filter((r) => r.autoDispatch);

  const roadLevel = (upgrades.roadsideAssistanceLevel ?? 0) as 0 | 1 | 2 | 3;
  const autoHalfPct = getAutoHalfOverhaulThreshold({ ...upgrades, autoHalfOverhaulEnabled: true }) ?? AUTO_HALF_OVERHAUL_RANGE.fixed;
  const roadTier = roadLevel > 0 ? ROADSIDE_TIERS[roadLevel as 1 | 2 | 3] : null;
  const roadNext = roadLevel < 3 ? ROADSIDE_TIERS[(roadLevel + 1) as 1 | 2 | 3] : null;
  const busyUnits = (upgrades.activeUtilityDispatches ?? []).length;

  const mechLevel = (upgrades.inHouseMechanicLevel ?? 0) as 0 | 1 | 2 | 3;
  const mechTier = MECHANIC_TIERS[mechLevel];
  const mechNext = mechLevel < MECHANIC_MAX_LEVEL ? MECHANIC_TIERS[(mechLevel + 1) as 1 | 2 | 3] : null;
  const baysBusy = fleet.filter((v) => v.status === 'maintenance' && v.maintenanceInHouse).length;
  const currentGameDay = Math.floor(now / 24) + 1;
  const daysToPayday = Math.max(0, (upgrades.mechanicNextPayDay ?? 0) - currentGameDay);
  const handleBuyMechanic = () => {
    const res = buyMechanic();
    report(res, 'In-house mechanic hired.', 'Could not hire a mechanic.');
  };
  const entity = LEGAL_ENTITIES[legalEntity];
  const nextEntity = entity.nextTier ? LEGAL_ENTITIES[entity.nextTier] : null;
  const hqCity = getCityOrNeutral(hqCityId);
  const annualTax = calculateFleetAnnualTax(fleet, hqCityId, legalEntity);
  const fleetLimit = Number.isFinite(entity.maxFleetSize) ? String(entity.maxFleetSize) : '∞';
  const handleEntityUpgrade = () => {
    const res = upgradeEntity();
    report(res, t('Legal entity upgraded.'), t('Could not upgrade.'));
  };
  const legalLevel = (upgrades.legalCounselLevel ?? 0) as 0 | 1 | 2 | 3;
  const legalNext = legalLevel < 3 ? LEGAL_TIERS[(legalLevel + 1) as 1 | 2 | 3] : null;
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const lawyerRetainer = upgrades.lawyerLevel ?? 0;
  const lawyerNextPrice = lawyerRetainer < LAWYER_RETAINER_MAX_LEVEL ? LAWYER_RETAINER_PRICES[lawyerRetainer] : null;
  const today = getCurrentDay(now);
  const bribeCost = BRIBE_COST[legalEntity];
  const bribeFine = BRIBE_FINE[legalEntity];
  const caughtChance = getBribeCaughtChance(lawyerRetainer);
  const bribeCooldownLeft = Math.max(0, BRIBE_COOLDOWN_DAYS - (today - (lastBribeDay ?? -999)));
  const scandalNow = isScandalActive(scandalUntilDay, today);
  const handleBuyLawyer = () => {
    const res = buyLawyer();
    report(res, t('Lawyer retainer upgraded.'), t('Could not upgrade.'));
  };
  const handleBribe = () => {
    if (!window.confirm(t('Pay for a Backdoor PR deal? If it is exposed you lose reputation, pay a fine and face a 30-day Public Scandal.'))) return;
    const res = bribe();
    if (!res.ok) showToast('err', res.error ?? t('Could not complete the deal.'));
    else if (res.caught) showToast('err', t('Public Scandal! The bribe was exposed. Reputation −35, a regulatory fine, lower demand and frozen credit for 30 days.'));
    else showToast('ok', t('The PR campaign worked: +35 reputation.'));
  };
  const handleBuyLegal = () => {
    const res = buyLegal();
    report(res, 'Legal Counsel upgraded.', 'Could not buy this upgrade.');
  };

  const handleBuyRoadside = () => {
    const res = buyRoadside();
    report(res, 'Roadside assistance upgraded.', 'Could not buy this upgrade.');
  };

  const handleBuy = () => {
    const res = buy();
    report(res, 'Auto-dispatch upgraded.', 'Could not buy this upgrade.');
  };

  return (
    <div className="touch-targets space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
          <Rocket className="h-5 w-5 text-sky-400" />
          {t('Upgrades')}
        </h2>
        <p className="mt-0.5 text-sm text-slate-400">{t('Spend cash on tools that run the business for you.')}</p>
      </div>

      {/* Auto-dispatch card */}
      <section data-active={owned > 0} className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{t('Auto-Dispatch')}</h3>
              <p className="text-xs text-slate-400">
                {t('Picks a car for each new booking and sends it for you.')}
                <InfoTip
                  text={`Before it sends a car, it waits ${AUTO_DISPATCH_WINDOW_SEC[0]}–${AUTO_DISPATCH_WINDOW_SEC[1]} seconds (at 1x speed) and shows its pick on the booking. Press Reject, or dispatch by hand, to take over. Faster speeds shorten the wait.`}
                />
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1" aria-label={`${t('Level')} ${owned} / 4`}>
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`h-2 w-8 rounded-full ${n <= owned ? 'bg-sky-500' : 'bg-slate-700'}`}
                title={`Level ${n}`}
              />
            ))}
            <span className="ml-2 text-xs font-semibold text-slate-300">
              {owned === 0 ? t('Not owned') : `Level ${owned}`}
            </span>
          </div>
        </div>

        {owned > 0 && (
          <div className="mt-5 grid gap-4 border-t border-slate-800 pt-5 md:grid-cols-2">
            {/* On/off + class upgrade switch */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Auto-dispatch')}</p>
                  <p className="text-xs text-slate-400">
                    {running > 0 ? `${t('Running at level')} ${running}.` : t('Off. You dispatch every booking yourself.')}
                  </p>
                </div>
                <Switch checked={upgrades.autoDispatchEnabled} onChange={setEnabled} label={t('Auto-dispatch on or off')} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Allow free class upgrades')}</p>
                  <p className="text-xs text-slate-400">
                    {mode === 1
                      ? t('Level 1 does not check this: it may send a higher class anyway.')
                      : t('Send a higher-class car at the booking’s original rate when no exact match is free.')}
                  </p>
                </div>
                <Switch
                  checked={upgrades.allowAutoClassUpgrade}
                  onChange={setAllowUpgrade}
                  label={t('Allow free class upgrades')}
                  disabled={mode === 1}
                />
              </div>
              {upgrades.allowAutoClassUpgrade && (
                <div className="rounded-lg bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="upgrade-rate-ratio" className="text-sm font-semibold text-slate-100">
                      {t('Minimum rate for an upgrade')}
                    </label>
                    <span className="text-sm font-bold text-sky-300">{Math.round((upgrades.classUpgradeMinRateRatio ?? 0.75) * 100)}%</span>
                  </div>
                  <input
                    id="upgrade-rate-ratio"
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    value={Math.round((upgrades.classUpgradeMinRateRatio ?? 0.75) * 100)}
                    onChange={(e) => setRateRatio(Number(e.target.value) / 100)}
                    className="mt-2 w-full accent-sky-500"
                  />
                  <div className="mt-1 flex gap-1.5">
                    {[50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => setRateRatio(pct / 100)}
                        aria-pressed={Math.round((upgrades.classUpgradeMinRateRatio ?? 0.75) * 100) === pct}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                          Math.round((upgrades.classUpgradeMinRateRatio ?? 0.75) * 100) === pct
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {t('A higher-class car only takes a lower-class booking when the booking pays at least this share of that car’s usual daily rate, and the trip still earns a profit.')}
                    {mode === 1 && ` ${t('Level 1 ignores this.')}`}
                  </p>
                </div>
              )}
            </div>

            {/* Mode picker */}
            <div>
              <p className="text-sm font-semibold text-slate-100">{t('Which level should run?')}</p>
              <p className="mb-2 text-xs text-slate-400">
                {t('A lower level is simpler and sometimes what you want. You can switch any time.')}
              </p>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-950/70 p-1 sm:grid-cols-4" role="radiogroup">
                {LEVELS.map((l) => {
                  const unlocked = l.level <= owned;
                  const active = mode === l.level;
                  return (
                    <button
                      key={l.level}
                      role="radio"
                      aria-checked={active}
                      disabled={!unlocked}
                      onClick={() => setMode(l.level)}
                      className={`flex flex-col items-center gap-0.5 rounded-md px-2 py-2 text-xs font-semibold transition disabled:cursor-not-allowed ${
                        active
                          ? 'bg-sky-600 text-white'
                          : unlocked
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-600'
                      }`}
                    >
                      {unlocked ? `Level ${l.level}` : <Lock className="h-3.5 w-3.5" />}
                      <span className="text-[10px] font-normal opacity-80">{unlocked ? t(l.name) : `${t('Level')} ${l.level}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Pending auto-dispatches */}
        {owned > 0 && (
          <div className="mt-5 border-t border-slate-800 pt-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Timer className="h-3.5 w-3.5" />{' '}{t('About to be sent (')}{queued.length})
            </p>
            {queued.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                {t('Nothing queued. New bookings show up here for a few seconds before the car leaves.')}
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {queued.map((r) => {
                  const veh = fleet.find((v) => v.uid === r.autoDispatch?.vehicleUid);
                  return (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/25 bg-sky-500/5 px-3 py-2 text-xs"
                    >
                      <span className="text-slate-200">
                        <strong><NoTranslate>{r.customerName}</NoTranslate></strong> · {veh?.plateNumber ?? t('car')}
                        {r.autoDispatch?.classUpgrade && <span className="text-amber-300">{' '}{t('· class upgrade')}</span>} ·{' '}
                        <Clock className="inline h-3 w-3 align-[-1px]" /> {autoDispatchSecondsLeft(r, now, speed)}s
                      </span>
                      <button
                        onClick={() => reject(r.id)}
                        className="rounded-md border border-slate-600 px-2.5 py-1 font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        {t('Reject')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Next level / buy */}
      {nextInfo && next && (
        <section className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                {owned === 0 ? t('Get started') : t('Next level')}
              </p>
              <h3 className="mt-0.5 text-base font-bold text-slate-100">
                {t('Level')}{' '}{next} · {t(nextInfo.name)}
              </h3>
              <p className="text-xs text-slate-400">{t(nextInfo.tagline)}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-slate-100"><NoTranslate>{formatIDR(price)}</NoTranslate></p>
              <button
                onClick={handleBuy}
                disabled={cash < price}
                className="mt-1 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < price ? <>{t('Need')} <NoTranslate>{formatIDR(price - cash)}</NoTranslate> {t('more')}</> : `${t('Buy level')} ${next}`}
              </button>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
            {nextInfo.perks.map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                {t(p)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* In-house roadside assistance */}
      <section data-active={roadLevel > 0} className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{t('In-House Roadside Assistance')}</h3>
              <p className="text-xs text-slate-400">
                {t('Your own utility vehicles at HQ fix flat tires, overheating and battery trouble on the spot, for a flat')}{' '}
                <NoTranslate>{formatIDR(HQ_ROADSIDE_FEE)}</NoTranslate>{' '}{t('and no stop of the clock.')}
                {' '}{t('If a renter crashes, the trip ends on the spot, you keep the full payout, and your own team tows the car home free and without delay. Without this upgrade a third-party tow costs')}{' '}
                <NoTranslate>{formatIDR(TOW_FEE_CITY_IDR)}</NoTranslate> {t('in town or')} <NoTranslate>{formatIDR(TOW_FEE_INTERCITY_IDR)}</NoTranslate> {t('between towns, and adds')}{' '}
                <NoTranslate>{TOW_DELAY_HOURS}</NoTranslate>{t('h in the body shop.')}
                <InfoTip text={t('A free unit leaves HQ automatically when a breakdown happens. It is busy until it is back, so a call while every unit is out stays as a normal decision for you. Out-of-fuel, traffic and extension events are not breakdowns.')} />
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1" aria-label={`Level ${roadLevel} of 3`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-2 w-8 rounded-full ${n <= roadLevel ? 'bg-amber-500' : 'bg-slate-700'}`} />
            ))}
            <span className="ml-2 text-xs font-semibold text-slate-300">
              {roadLevel === 0 ? t('Not owned') : `Level ${roadLevel}`}
            </span>
          </div>
        </div>

        {roadTier && (
          <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-950/60 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Units free')}</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-400">
                {Math.max(0, roadTier.maxUnits - busyUnits)} <span className="text-sm font-normal text-slate-400">of {roadTier.maxUnits}</span>
              </p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Out on a call')}</p>
              <p className="mt-0.5 text-lg font-bold text-amber-400">{busyUnits}</p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Back at HQ after')}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-100">{formatUnit(roadTier.turnaroundHours, 'h')}</p>
            </div>
          </div>
        )}

        {roadNext && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3">
            <div className="text-sm">
              <p className="font-semibold text-slate-100">
                {roadLevel === 0 ? t('Get started: ') : t('Next: ')}{t('Level')}{' '}{roadLevel + 1}
              </p>
              <p className="text-xs text-slate-400">
                {roadNext.maxUnits}{' '}{t('utility vehicle')}{roadNext.maxUnits === 1 ? '' : 's'}{' '}{t('at HQ · back after')}{' '}
                {roadNext.turnaroundHours}{t('h per call')}
              </p>
            </div>
            <div className="text-right">
              <p className="text-base font-bold text-slate-100"><NoTranslate>{formatIDR(roadNext.price)}</NoTranslate></p>
              <button
                onClick={handleBuyRoadside}
                disabled={cash < roadNext.price}
                className="mt-1 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < roadNext.price ? <>{t('Need')} <NoTranslate>{formatIDR(roadNext.price - cash)}</NoTranslate> {t('more')}</> : `${t('Buy level')} ${roadLevel + 1}`}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <div
              key={n}
              className={`rounded-lg border px-3 py-2 text-xs ${
                n <= roadLevel ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-300' : 'border-slate-800 text-slate-400'
              }`}
            >
              <p className="font-semibold text-slate-200">
                {t('Level')}{' '}{n} · <NoTranslate>{formatIDR(ROADSIDE_TIERS[n].price)}</NoTranslate>
              </p>
              <p>
                {ROADSIDE_TIERS[n].maxUnits}{' '}{t('unit')}{ROADSIDE_TIERS[n].maxUnits === 1 ? '' : 's'}, {ROADSIDE_TIERS[n].turnaroundHours}{t('h turnaround')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Legal entity & HQ relocation */}
      <section className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">{t('Legal Entity & HQ Relocation')}</h3>
            <p className="text-xs text-slate-400">
              {t('How your company is registered sets your fleet limit and annual vehicle tax. Your HQ city sets plates, payouts and costs.')}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 border-t border-slate-800 pt-4 lg:grid-cols-2">
          {/* Entity */}
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Legal entity')}</p>
            <p className="mt-0.5 text-sm font-bold text-slate-100">{t(entity.label)}</p>
            <p className="mt-1 text-xs text-slate-400">{t(entity.perksSummary)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-slate-950/60 p-2.5">
                <p className="text-slate-500">{t('Cars')}</p>
                <p className="mt-0.5 text-base font-bold text-slate-100">
                  {fleet.length} <span className="text-sm font-normal text-slate-400">/ {fleetLimit}</span>
                </p>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-2.5">
                <p className="text-slate-500">{t('Annual vehicle tax (PKB)')}</p>
                <NoTranslate className="mt-0.5 block text-base font-bold text-slate-100">{formatIDR(annualTax)}</NoTranslate>
              </div>
            </div>
            {nextEntity ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/25 bg-sky-500/5 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    {t('Upgrade to')} {t(nextEntity.label)}
                  </p>
                  <p className="text-xs text-slate-400">{t(nextEntity.perksSummary)}</p>
                </div>
                <div className="text-right">
                  <NoTranslate className="block text-base font-bold text-slate-100">{formatIDR(nextEntity.upgradeCost)}</NoTranslate>
                  <button
                    onClick={handleEntityUpgrade}
                    disabled={cash < nextEntity.upgradeCost}
                    className="mt-1 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    {cash < nextEntity.upgradeCost ? `${t('Need')} ${formatIDR(nextEntity.upgradeCost - cash)} ${t('more')}` : t('Register')}
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-emerald-300">{t('You are at the top tier: unlimited fleet and the lowest tax.')}</p>
            )}
          </div>

          {/* HQ */}
          <div>
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500">
              <MapPinned className="h-3 w-3" /> {t('HQ city')}
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-100">
              <NoTranslate>{hqCity.name}</NoTranslate>{' '}
              <NoTranslate className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-amber-300">{hqCity.platePrefix}</NoTranslate>
            </p>
            <div className="mt-2">
              <CityEffects cityId={hqCity.id} />
            </div>
            <div className="mt-3">
              <HqRelocationPanel />
            </div>
          </div>
        </div>

      </section>

      {/* In-house repairman */}
      <section data-active={mechLevel > 0} className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{t('In-House Repairman')}</h3>
              <p className="text-xs text-slate-400">
                {t('Your own workshop bays: cheaper, much faster service, and cars look after themselves.')}
                <InfoTip text={`A mechanic on the payroll services your cars in your own bays (the number of bays is how many cars can be in at once). When every bay is busy, a car goes to the external workshop at the normal price and time. Salary is paid every 30 days.`} />
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1" aria-label={`Level ${mechLevel} of 2`}>
            {[1, 2].map((n) => (
              <span key={n} className={`h-2 w-10 rounded-full ${n <= mechLevel ? 'bg-emerald-500' : 'bg-slate-700'}`} />
            ))}
            <span className="ml-2 text-xs font-semibold text-slate-300">
              {mechLevel === 0 ? t('External workshop') : t(mechTier.name)}
            </span>
          </div>
        </div>

        {mechLevel > 0 && (
          <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-950/60 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Bays in use')}</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-400">
                {baysBusy} <span className="text-sm font-normal text-slate-400">/ {mechTier.bays}</span>
              </p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">{t('Payroll')}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-100">
                <NoTranslate>{formatIDR(mechTier.monthlySalary)}</NoTranslate>
                <span className="text-sm font-normal text-slate-400">{' '}{t('/ 30 days')}</span>
              </p>
              <p className="text-[11px] text-slate-500">{t('Next payday in')}{' '}{daysToPayday}{' '}{t('day')}{daysToPayday === 1 ? '' : 's'}</p>
            </div>
            <div className="space-y-3 rounded-lg bg-slate-950/60 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Auto-refuel')}</p>
                  <p className="text-[11px] text-slate-400">{t('Fill the tank right after each rental, at the current pump price.')}</p>
                </div>
                <Switch checked={upgrades.autoRefuelEnabled !== false} onChange={setAutoRefuel} label={t('Auto-refuel')} />
              </div>
              <div className="flex items-center justify-between gap-3 border-l-2 border-amber-500/40 pl-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Use subsidised fuel (Pertalite)')}</p>
                  <p className="text-[11px] text-slate-400">
                    {t('For petrol cars under Rp 500 jt: a fixed Rp 10.000 a litre, but rentals pay 6% less and breakdowns come about 1.5–1.8× as often. Other cars keep normal fuel.')}
                  </p>
                </div>
                <Switch
                  checked={upgrades.autoRefuelSubsidized === true}
                  onChange={setAutoRefuelSubsidized}
                  label={t('Use subsidised fuel (Pertalite)')}
                  disabled={upgrades.autoRefuelEnabled === false}
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-l-2 border-rose-500/40 pl-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Use subsidised diesel (Biosolar)')}</p>
                  <p className="text-[11px] text-slate-400">
                    {t('For every diesel car, whatever its price: Rp 6.800 a litre against Rp 23.700 for Dexlite. The price of it: rentals pay 9% less, breakdowns come about 2.4× as often, and an engine damaged by it costs double to service.')}
                  </p>
                </div>
                <Switch
                  checked={upgrades.autoRefuelSubsidizedDiesel === true}
                  onChange={setAutoRefuelSubsidizedDiesel}
                  label={t('Use subsidised diesel (Biosolar)')}
                  disabled={upgrades.autoRefuelEnabled === false}
                />
              </div>
              {mechLevel >= 2 && (
                <div className="flex items-center justify-between gap-3 border-l-2 border-emerald-500/40 pl-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{t('Only fill when the price is normal or lower')}</p>
                    <p className="text-[11px] text-slate-400">
                      {t('Skips the auto-refuel while pump prices are above their normal level (for example after a fuel price hike). Cars stay low until the price drops, so refuel them yourself if you need them sooner.')}
                    </p>
                  </div>
                  <Switch
                    checked={upgrades.autoRefuelOnlyAtNormalPrice === true}
                    onChange={setAutoRefuelOnlyNormal}
                    label={t('Only fill when the price is normal or lower')}
                    disabled={upgrades.autoRefuelEnabled === false}
                  />
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t('Auto-repair')}</p>
                  <p className="text-[11px] text-slate-400">
                    {t('Service idle cars at')} {getMechanicThreshold(upgrades)}% {t('condition or below, when a bay is free.')}
                  </p>
                </div>
                <Switch checked={upgrades.autoRepairEnabled !== false} onChange={setAutoRepair} label={t('Auto-repair')} />
              </div>
            </div>
          </div>
        )}

        {mechLevel > 0 && (
          <div className="mt-3 rounded-lg bg-slate-950/60 p-3">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="mechanic-threshold" className="text-sm font-semibold text-slate-100">
                {t('Service threshold')}
              </label>
              <span className="text-sm font-bold text-emerald-400">{getMechanicThreshold(upgrades)}%</span>
            </div>
            {mechLevel >= 2 ? (
              <>
                <input
                  id="mechanic-threshold"
                  type="range"
                  min={MECHANIC_THRESHOLD_RANGE.min}
                  max={MECHANIC_THRESHOLD_RANGE.max}
                  step={MECHANIC_THRESHOLD_RANGE.step}
                  value={getMechanicThreshold(upgrades)}
                  onChange={(e) => setMechanicThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-500"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  {t('A higher number keeps the fleet in better shape but sends cars to the bay more often (and uses the bays and wages more). Cars on the road wait until they are back.')}
                </p>
              </>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">
                {t('Fixed at 50% for the apprentice. The master mechanic lets you set this anywhere from')}{' '}{MECHANIC_THRESHOLD_RANGE.min}% to {MECHANIC_THRESHOLD_RANGE.max}%.
              </p>
            )}
          </div>
        )}

        {mechLevel >= 2 && (
          <div className="mt-3 space-y-2 rounded-lg bg-slate-950/60 p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-100">{t('Auto Half-Overhaul')}</p>
                <p className="text-[11px] text-slate-400">
                  {t('Sends an idle car for a Half Overhaul by itself once its extra wear reaches the threshold, if the cash is there. The usual overhaul price applies, with the master workshop discount at Level 3.')}
                </p>
              </div>
              <Switch checked={upgrades.autoHalfOverhaulEnabled !== false} onChange={setAutoHalfOverhaul} label={t('Auto Half-Overhaul')} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="auto-half-overhaul" className="text-sm font-semibold text-slate-100">
                {t('Extra wear threshold')}
              </label>
              <NoTranslate className="text-sm font-bold text-emerald-400">{autoHalfPct}%</NoTranslate>
            </div>
            {mechLevel >= MECHANIC_MAX_LEVEL ? (
              <input
                id="auto-half-overhaul"
                type="range"
                min={AUTO_HALF_OVERHAUL_RANGE.min}
                max={AUTO_HALF_OVERHAUL_RANGE.max}
                step={AUTO_HALF_OVERHAUL_RANGE.step}
                value={autoHalfPct}
                disabled={upgrades.autoHalfOverhaulEnabled === false}
                onChange={(e) => setAutoHalfOverhaulThreshold(Number(e.target.value))}
                className="w-full accent-emerald-500 disabled:opacity-40"
              />
            ) : (
              <p className="text-[11px] text-slate-400">
                {t('Locked at')} <NoTranslate>{AUTO_HALF_OVERHAUL_RANGE.fixed}%</NoTranslate> {t('for the master mechanic. The master workshop lets you set it from')}{' '}
                <NoTranslate>{AUTO_HALF_OVERHAUL_RANGE.min}%</NoTranslate> {t('to')} <NoTranslate>{AUTO_HALF_OVERHAUL_RANGE.max}%</NoTranslate>.
              </p>
            )}
            <p className="text-[11px] text-slate-500">
              {t('Extra wear is the mileage penalty a car carries: 10% above 50.000 km of wear, 25% above 100.000 km, 45% above 150.000 km and 70% above 200.000 km. A Full Overhaul is never automatic: you start it yourself.')}
            </p>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left text-xs">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 pr-3 font-medium">{t('Level')}</th>
                <th className="py-1 pr-3 font-medium">{t('Set-up')}</th>
                <th className="py-1 pr-3 font-medium">{t('Salary / 30 days')}</th>
                <th className="py-1 pr-3 font-medium">{t('Bays')}</th>
                <th className="py-1 pr-3 font-medium">{t('Service time (condition 50%)')}</th>
                <th className="py-1 font-medium">{t('Service cost')}</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              {([0, 1, 2, 3] as const).map((n) => {
                const mt = MECHANIC_TIERS[n];
                const hours = n === 0 ? externalRepairHours(50) : inHouseRepairHours(50, n);
                return (
                  <tr key={n} className={n === mechLevel ? 'bg-emerald-500/10 font-semibold text-slate-100' : ''}>
                    <td className="py-1.5 pr-3">{n === 0 ? t('External workshop') : `Lv.${n} ${t(mt.name)}`}</td>
                    <td className="py-1.5 pr-3">{n === 0 ? '—' : <NoTranslate>{formatIDR(mt.setupCost)}</NoTranslate>}</td>
                    <td className="py-1.5 pr-3">{n === 0 ? '—' : <NoTranslate>{formatIDR(mt.monthlySalary)}</NoTranslate>}</td>
                    <td className="py-1.5 pr-3">{n === 0 ? '—' : mt.bays}</td>
                    <td className="py-1.5 pr-3">{formatUnit(hours, 'h')}{n >= 2 ? t(' (always 1h)') : n === 1 ? t(' (min 2h)') : ''}</td>
                    <td className="py-1.5">{Math.round(mt.costMult * 100)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p
          className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
            mechLevel >= MECHANIC_MAX_LEVEL ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-slate-800 bg-slate-950/60 text-slate-400'
          }`}
        >
          <strong className="text-slate-100">Lv.<NoTranslate>{MECHANIC_MAX_LEVEL}</NoTranslate> {t('Master workshop')}:</strong>{' '}
          {t('keeps every master mechanic perk and unlocks in-house engine and HV rebuild tooling that cuts Half Overhaul and Full General Overhaul costs by')}{' '}
          <NoTranslate>{Math.round((1 - MASTER_WORKSHOP_OVERHAUL_MULT) * 100)}%</NoTranslate>. {t('Lower levels give no overhaul discount.')}
        </p>

        {mechNext && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3">
            <div className="text-sm">
              <p className="font-semibold text-slate-100">
                {mechLevel === 0 ? t('Hire a mechanic: ') : t('Promote: ')}Lv.{mechLevel + 1} {t(mechNext.name)}
              </p>
              <p className="text-xs text-slate-400">
                {t('Then')}{' '}<NoTranslate>{formatIDR(mechNext.monthlySalary)}</NoTranslate>{' '}{t('every 30 days. Worth it once several cars are servicing regularly.')}
              </p>
            </div>
            <div className="text-right">
              <NoTranslate className="block text-base font-bold text-slate-100">{formatIDR(mechNext.setupCost)}</NoTranslate>
              <button
                onClick={handleBuyMechanic}
                disabled={cash < mechNext.setupCost}
                className="mt-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < mechNext.setupCost ? <>{t('Need')} <NoTranslate>{formatIDR(mechNext.setupCost - cash)}</NoTranslate> {t('more')}</> : `${t('Buy level')} ${mechLevel + 1}`}
              </button>
            </div>
          </div>
        )}
      </section>

      <GpsTrackerPanel />

      {/* Legal Counsel */}
      <section data-active={legalLevel > 0} className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{t('Legal Counsel')}</h3>
              <p className="text-xs text-slate-400">
                {t('A failed VIP job can end in a lawsuit. Lawyers make suits rarer and cheaper, and give you better odds in court.')}
                <InfoTip text={t('Counsel never softens the −10 reputation for a failed VIP job. It only affects the lawsuit: how likely it is, how much the settlement is, and your chance of winning if you fight.')} />
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1" aria-label={`Level ${legalLevel} of 3`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-2 w-8 rounded-full ${n <= legalLevel ? 'bg-indigo-500' : 'bg-slate-700'}`} />
            ))}
            <span className="ml-2 text-xs font-semibold text-slate-300">
              {legalLevel === 0 ? t('No lawyer') : `Level ${legalLevel}`}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[28rem] text-left text-xs">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 pr-3 font-medium">{t('Level')}</th>
                <th className="py-1 pr-3 font-medium">{t('Price')}</th>
                <th className="py-1 pr-3 font-medium">{t('Lawsuit chance (government / celebrity)')}</th>
                <th className="py-1 pr-3 font-medium">{t('Settlement')}</th>
                <th className="py-1 font-medium">{t('Win in court')}</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              {([0, 1, 2, 3] as const).map((n) => {
                const tier = n === 0 ? { price: 0, chanceMult: 1, settleMult: 1, winChance: 0.35 } : LEGAL_TIERS[n];
                return (
                  <tr key={n} className={n === legalLevel ? 'bg-indigo-500/10 font-semibold text-slate-100' : ''}>
                    <td className="py-1.5 pr-3">{n === 0 ? t('None') : `Level ${n}`}</td>
                    <td className="py-1.5 pr-3">{n === 0 ? '—' : <NoTranslate>{formatIDR(tier.price)}</NoTranslate>}</td>
                    <td className="py-1.5 pr-3">
                      {pct(LAWSUIT_BASE_CHANCE.government * tier.chanceMult)} / {pct(LAWSUIT_BASE_CHANCE.celebrity * tier.chanceMult)}
                    </td>
                    <td className="py-1.5 pr-3">{pct(2 * tier.settleMult)}{' '}{t('of the job\'s pay')}</td>
                    <td className="py-1.5">{pct(tier.winChance)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {legalNext && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-3">
            <p className="text-sm font-semibold text-slate-100">
              {legalLevel === 0 ? t('Hire a lawyer: ') : t('Next: ')}{t('Level')}{' '}{legalLevel + 1}
            </p>
            <div className="text-right">
              <NoTranslate className="block text-base font-bold text-slate-100">{formatIDR(legalNext.price)}</NoTranslate>
              <button
                onClick={handleBuyLegal}
                disabled={cash < legalNext.price}
                className="mt-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < legalNext.price ? <>{t('Need')} <NoTranslate>{formatIDR(legalNext.price - cash)}</NoTranslate> {t('more')}</> : `${t('Buy level')} ${legalLevel + 1}`}
              </button>
            </div>
          </div>
        )}
      </section>

      <FinancialManagerPanel />

      {/* Corporate Lawyer Retainer */}
      <section data-active={lawyerRetainer > 0} className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            <Scale className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-100">{t('Corporate Lawyer Retainer')}</h3>
            <p className="text-xs text-slate-400">
              {t('A firm on retainer keeps your name out of trouble. Each level lowers the chance a Backdoor PR bribe is caught by 1 point.')}{' '}{t('It also lowers the chance of a VIP lawsuit by 1 point per level.')}
            </p>
            <p className="mt-1 text-xs text-amber-200">
              {t('If a Financial Manager runs away with your money, each level wins back')}{' '}<NoTranslate>{Math.round(FM_RECOVERY_SHARE_PER_LEVEL * 100)}%</NoTranslate>{' '}{t('of it after')}{' '}<NoTranslate>{FM_RECOVERY_DAYS}</NoTranslate>{' '}{t('days. Your level recovers:')}{' '}
              <NoTranslate className="font-bold">{Math.round(getFmRecoveryShare(lawyerRetainer) * 100)}%</NoTranslate>
            </p>
            <p className="mt-1 text-xs text-amber-200">
              {t('When a renter crashes a car, the lawyer sues for part of what you paid (the whole repair under TLO, the deductible under All Risk): each level wins back')}{' '}
              <NoTranslate>{Math.round(CRASH_RECOVERY_SHARE_PER_LEVEL * 100)}%</NoTranslate>, {t('paid')} <NoTranslate>{CRASH_RECOVERY_DAYS}</NoTranslate> {t('days later. Flood damage is not recoverable. Your level recovers:')}{' '}
              <NoTranslate className="font-bold">{Math.round(getCrashRecoveryShare(lawyerRetainer) * 100)}%</NoTranslate>
            </p>
            <div className="mt-2 flex items-center gap-1" aria-label={`Level ${lawyerRetainer} of ${LAWYER_RETAINER_MAX_LEVEL}`}>
              {Array.from({ length: LAWYER_RETAINER_MAX_LEVEL }, (_, i) => (
                <span key={i} className={`h-2 w-8 rounded-full ${i < lawyerRetainer ? 'bg-indigo-500' : 'bg-slate-700'}`} />
              ))}
              <span className="ml-2 text-xs text-slate-400">
                {t('Level')} <NoTranslate>{lawyerRetainer}</NoTranslate>/<NoTranslate>{LAWYER_RETAINER_MAX_LEVEL}</NoTranslate> · {t('Caught chance')}{' '}
                <NoTranslate>{Math.round(caughtChance * 100)}%</NoTranslate>
              </span>
            </div>
          </div>
        </div>
        {lawyerNextPrice !== null && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-3">
            <p className="text-sm font-semibold text-slate-100">
              {t('Next: ')}{t('Level')}{' '}{lawyerRetainer + 1}
              <span className="ml-2 text-xs font-normal text-slate-400">
                → {t('Caught chance')} <NoTranslate>{Math.round(getBribeCaughtChance(lawyerRetainer + 1) * 100)}%</NoTranslate>
              </span>
            </p>
            <div className="text-right">
              <NoTranslate className="block text-base font-bold text-slate-100">{formatIDR(lawyerNextPrice)}</NoTranslate>
              <button
                onClick={handleBuyLawyer}
                disabled={cash < lawyerNextPrice}
                className="mt-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < lawyerNextPrice ? <>{t('Need')} <NoTranslate>{formatIDR(lawyerNextPrice - cash)}</NoTranslate> {t('more')}</> : `${t('Buy level')} ${lawyerRetainer + 1}`}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Backdoor PR / Bribe */}
      <section className="stub-card stub-p5 rounded-xl border border-rose-500/30 bg-slate-900/90 p-5 shadow-sm">
        <div className="stub-head flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-100">{t('Backdoor PR / Bribe')}</h3>
            <p className="text-xs text-slate-400">
              {t('Pay an under-the-table fee to polish your public image. A gamble: it can also blow up in your face.')}
            </p>
          </div>
        </div>
        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-lg bg-slate-950/60 p-2.5">
            <dt className="text-slate-400">{t('Cost')}</dt>
            <dd className="font-bold text-slate-100"><NoTranslate>{formatIDR(bribeCost)}</NoTranslate></dd>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5">
            <dt className="text-slate-400">{t('If it works')}</dt>
            <dd className="font-bold text-emerald-300"><NoTranslate>+{BRIBE_REPUTATION_SWING}%</NoTranslate> {t('reputation')}</dd>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5">
            <dt className="text-slate-400">{t('Caught chance')}</dt>
            <dd className="font-bold text-rose-300"><NoTranslate>{Math.round(caughtChance * 100)}%</NoTranslate></dd>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5">
            <dt className="text-slate-400">{t('Cooldown')}</dt>
            <dd className="font-bold text-slate-100">
              {bribeCooldownLeft > 0 ? <><NoTranslate>{bribeCooldownLeft}</NoTranslate> {t('d left')}</> : t('Ready')}
            </dd>
          </div>
        </dl>
        <div className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-100">
          <p className="font-semibold">{t('If you are caught:')}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>{t('Reputation drops by')} <NoTranslate>{BRIBE_REPUTATION_SWING}%</NoTranslate>.</li>
            <li>{t('Regulatory fine of')} <NoTranslate>{formatIDR(bribeFine)}</NoTranslate>.</li>
            <li>
              {t('Public Scandal for')} <NoTranslate>{SCANDAL_DAYS}</NoTranslate> {t('days: customer demand −')}<NoTranslate>{Math.round((1 - SCANDAL_DEMAND_MULT) * 100)}%</NoTranslate>{t(', no VIP offers.')}
            </li>
            <li>{t('Credit freeze: banks refuse new financing and working-capital loans during the scandal.')}</li>
          </ul>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {scandalNow ? (
            <p className="text-xs font-semibold text-rose-300">
              {t('Public Scandal active:')} <NoTranslate>{(scandalUntilDay ?? today) - today + 1}</NoTranslate> {t('d left')}
            </p>
          ) : <span />}
          <button
            onClick={handleBribe}
            disabled={bribeCooldownLeft > 0 || cash < bribeCost}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            {bribeCooldownLeft > 0
              ? t('On cooldown')
              : cash < bribeCost
                ? <>{t('Need')} <NoTranslate>{formatIDR(bribeCost - cash)}</NoTranslate> {t('more')}</>
                : t('Pay the bribe')}
          </button>
        </div>
      </section>

      {/* All levels at a glance */}
      <section>
        <h3 className="mb-2 text-sm font-semibold text-slate-300">{t('All levels')}</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {LEVELS.map((l) => {
            const have = l.level <= owned;
            return (
              <div
                key={l.level}
                data-active={have}
                className={`stub-card stub-tilt rounded-xl border p-4 ${have ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-800 bg-slate-900/60'}`}
              >
                <div className="stub-head">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-100">
                    {t('Level')}{' '}{l.level} · {t(l.name)}
                  </p>
                  {have && <Check className="h-4 w-4 text-emerald-400" />}
                </div>
                <p className="text-xs text-slate-400"><NoTranslate>{formatIDR(AUTO_DISPATCH_PRICES[l.level])}</NoTranslate></p>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-slate-400">
                  {l.perks.map((p) => (
                    <li key={p}>• {t(p)}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
