import React, { useEffect, useRef, useState } from 'react';
import { useT } from './i18n/useT';
import { AlertTriangle, Car, Map as MapIcon, ReceiptText, Rocket, Store } from 'lucide-react';
import { UpgradesView } from './components/UpgradesView';
import { DealershipView } from './components/DealershipView';
import { FinanceLedgerView } from './components/FinanceLedgerView';
import { FleetAndDispatch } from './components/FleetAndDispatch';
import { FleetMapView } from './components/FleetMapView';
import { AuthModal } from './components/AuthModal';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { SYSTEM_POLL_MS, useSystemStore } from './store/useSystemStore';
import { BankruptcyModal } from './components/BankruptcyModal';
import { CompanyModal } from './components/CompanyModal';
import { HqSetupModal } from './components/HqSetupModal';
import { applyFleetAccent } from './utils/cardStyle';
import { NextActionBar } from './components/NextActionBar';
import { ToastHost } from './components/ToastHost';
import { TipsPanel } from './components/TipsPanel';
import { GuidedTour } from './components/GuidedTour';
import { HudBar } from './components/HudBar';
import { MarketEventsBar } from './components/MarketEventsBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ServerEventModal } from './components/ServerEventModal';
import { useIsMobile } from './utils/useIsMobile';
import { AUTOSYNC_INTERVAL_MS, hasUnsyncedChanges, useAuthStore } from './store/useAuthStore';
import { useGameStore } from './store/useGameStore';
import { TICK_HOURS, getPaintColor } from './engine/simulation';
import type { GameSpeed } from './types/game';
import { playAlert, playCashRegister, playClick, playNews, unlockAudio } from './utils/sound';

type ActiveTab = 'garage' | 'dealership' | 'map' | 'finance' | 'upgrades';

const TAB_SHORTCUTS: Record<string, ActiveTab> = {
  q: 'garage',
  w: 'dealership',
  e: 'map',
  r: 'finance',
  t: 'upgrades',
};

const SPEED_SHORTCUTS: Record<string, GameSpeed> = {
  '`': 0.5,
  '1': 1,
  '2': 2,
  '3': 4,
};

/** Tabs in the order a swipe moves through them (the same order as the nav bar) */
const TAB_ORDER: ActiveTab[] = ['garage', 'dealership', 'map', 'finance', 'upgrades'];

/** Where a touch must not start a tab swipe: the map, controls that slide, and anything that scrolls sideways */
function blocksSwipe(start: EventTarget | null, boundary: HTMLElement): boolean {
  let el = start instanceof HTMLElement ? start : null;
  while (el && el !== boundary) {
    if (el.matches('.leaflet-container, input, select, textarea, [role="slider"], [data-no-swipe]')) return true;
    const overflowX = getComputedStyle(el).overflowX;
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1) return true;
    el = el.parentElement;
  }
  return false;
}

/** True when a keystroke belongs to a text field or an open dialog, not the game. */
function shouldIgnoreShortcut(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  if (document.querySelector('[role="dialog"][aria-modal="true"]')) return true;
  const el = e.target as HTMLElement | null;
  if (!el) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function GameApp() {
  const t = useT();
  const [activeTab, setActiveTab] = useState<ActiveTab>('garage');

  const speed = useGameStore((s) => s.speed);
  const tick = useGameStore((s) => s.tick);
  const mainRef = useRef<HTMLElement | null>(null);
  const lastTabIndex = useRef(0);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const pressFastSpeed = useGameStore((s) => s.pressFastSpeed);
  const isMobile = useIsMobile();
  const companyName = useGameStore((s) => s.companyName);
  const needsCompanySetup = companyName.trim() === '';
  const fleetColor = useGameStore((s) => s.companyColor);
  // The ticket style paints its highlights in the company's own colour
  useEffect(() => {
    applyFleetAccent(needsCompanySetup ? undefined : getPaintColor(fleetColor).hex);
  }, [fleetColor, needsCompanySetup]);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const needsHq = !needsCompanySetup && hqCityId === null;
  const tipsEnabled = useGameStore((s) => s.tipsEnabled);
  const tutorialSeen = useGameStore((s) => s.tutorialSeen);
  const [helpOpen, setHelpOpen] = useState(false);
  const tutorialOpen = !needsCompanySetup && !needsHq && (helpOpen || (tipsEnabled && !tutorialSeen));
  // Hold the clock until the company has been set up
  useEffect(() => {
    if ((needsCompanySetup || needsHq || tutorialOpen) && useGameStore.getState().speed !== 0) setSpeed(0);
  }, [needsCompanySetup, needsHq, tutorialOpen, setSpeed]);
  const requestsCount = useGameStore((s) => s.requests.length);
  const activeAlertsCount = useGameStore(
    (s) => s.fleet.filter((v) => Boolean(v.activeRental?.alertMessage)).length
  );
  const pendingEventsCount = useGameStore(
    (s) => s.fleet.filter((v) => Boolean(v.activeRental?.pendingEvent)).length
  );
  const mapBadgeCount = activeAlertsCount + pendingEventsCount;

  // Simulation clock: 1x = one in-game hour per 1.5 s, advanced in 10-minute steps
  // (4 steps/s at 1x). Faster speeds cap at 8 steps/s and take bigger steps instead.
  useEffect(() => {
    if (speed === 0) return;
    const REAL_MS_PER_GAME_HOUR = 1500;
    const MAX_STEPS_PER_SEC = 8;
    const stepsPerSec = Math.min(MAX_STEPS_PER_SEC, (1000 / REAL_MS_PER_GAME_HOUR / TICK_HOURS) * speed);
    const hoursPerStep = (speed * 1000) / REAL_MS_PER_GAME_HOUR / stepsPerSec;
    // No single step covers more than an hour, so the fastest speed plays by the same rules as the others
    const substeps = Math.max(1, Math.ceil(hoursPerStep - 1e-9));
    const timer = window.setInterval(() => {
      for (let i = 0; i < substeps; i++) tick(hoursPerStep / substeps);
    }, 1000 / stepsPerSec);
    return () => window.clearInterval(timer);
  }, [speed, tick]);

  // Swipe left or right on the content to move between tabs (phones and tablets)
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let start: { x: number; y: number; time: number } | null = null;
    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      const modalOpen = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
      start =
        e.touches.length === 1 && !modalOpen && !blocksSwipe(e.target, main)
          ? { x: t.clientX, y: t.clientY, time: Date.now() }
          : null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const quick = Date.now() - start.time < 800;
      start = null;
      // A clear sideways flick, not a vertical scroll that drifted
      if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      setActiveTab((current) => {
        const next = TAB_ORDER.indexOf(current) + (dx < 0 ? 1 : -1);
        return next < 0 || next >= TAB_ORDER.length ? current : TAB_ORDER[next];
      });
      playClick();
    };
    const cancel = () => {
      start = null;
    };
    main.addEventListener('touchstart', onStart, { passive: true });
    main.addEventListener('touchend', onEnd, { passive: true });
    main.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      main.removeEventListener('touchstart', onStart);
      main.removeEventListener('touchend', onEnd);
      main.removeEventListener('touchcancel', cancel);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return;
      const key = e.key.toLowerCase();

      if (e.code === 'Space' || key === ' ') {
        // Also stops page scroll / activating a focused button
        e.preventDefault();
        if (e.repeat) return;
        const current = useGameStore.getState().speed;
        setSpeed(current === 0 ? 1 : 0);
        playClick();
        return;
      }

      const nextSpeed = SPEED_SHORTCUTS[key];
      if (nextSpeed !== undefined) {
        e.preventDefault();
        if (nextSpeed === 4) {
          if (e.repeat) return; // holding the key must not count as repeated presses
          pressFastSpeed();
        } else setSpeed(nextSpeed);
        playClick();
        return;
      }

      const nextTab = TAB_SHORTCUTS[key];
      if (nextTab && !e.repeat) {
        e.preventDefault();
        setActiveTab(nextTab);
        playClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSpeed, pressFastSpeed]);

  // UI click sounds for any button, plus unlocking audio on the first gesture
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      unlockAudio();
      const target = e.target as HTMLElement | null;
      const button = target?.closest('button, [role="button"]');
      if (button && !(button as HTMLButtonElement).disabled) playClick();
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  // Event sounds derived from store transitions (keeps the engine free of side effects)
  useEffect(() => {
    return useGameStore.subscribe((state, prev) => {
      if (state.ledger !== prev.ledger) {
        const seen = new Set(prev.ledger.map((l) => l.id));
        const newPayout = state.ledger.some(
          (l) => !seen.has(l.id) && l.type === 'income' && l.category === 'rental'
        );
        if (newPayout) playCashRegister();
      }

      if (state.marketEvents !== prev.marketEvents) {
        const known = new Set((prev.marketEvents ?? []).map((e) => e.id));
        if ((state.marketEvents ?? []).some((e) => !known.has(e.id))) playNews();
      }

      if (state.fleet !== prev.fleet) {
        const prevByUid = new Map(prev.fleet.map((v) => [v.uid, v.activeRental] as const));
        const newAlert = state.fleet.some((v) => {
          const before = prevByUid.get(v.uid);
          const msg = v.activeRental?.alertMessage;
          const evt = v.activeRental?.pendingEvent?.id;
          return (
            (Boolean(msg) && msg !== before?.alertMessage) ||
            (Boolean(evt) && evt !== before?.pendingEvent?.id)
          );
        });
        if (newAlert) playAlert();
      }
    });
  }, []);

  // The new tab slides in from the side it lies on (the class is dropped again once it has played)
  const tabIndex = TAB_ORDER.indexOf(activeTab);
  const [slide, setSlide] = useState('');
  useEffect(() => {
    const previous = lastTabIndex.current;
    lastTabIndex.current = tabIndex;
    if (previous === tabIndex) return;
    setSlide(tabIndex > previous ? 'tab-in-from-right' : 'tab-in-from-left');
    const timer = window.setTimeout(() => setSlide(''), 260);
    return () => window.clearTimeout(timer);
  }, [tabIndex]);

  const navTabs: Array<{
    id: ActiveTab;
    label: string;
    /** Longer description for the tooltip */
    hint: string;
    shortcut: string;
    icon: React.ReactNode;
    badge?: number;
    badgeAlert?: boolean;
  }> = [
    {
      id: 'garage',
      label: 'Garage',
      hint: 'Your cars and customer bookings',
      shortcut: 'Q',
      icon: <Car className="h-4 w-4" />,
      badge: requestsCount > 0 ? requestsCount : undefined,
    },
    {
      id: 'dealership',
      label: 'Dealership',
      hint: 'Buy new or used cars',
      shortcut: 'W',
      icon: <Store className="h-4 w-4" />,
    },
    {
      id: 'map',
      label: 'Live Map',
      hint: 'Watch your cars on the road',
      shortcut: 'E',
      icon: <MapIcon className="h-4 w-4" />,
      badge: mapBadgeCount > 0 ? mapBadgeCount : undefined,
      badgeAlert: mapBadgeCount > 0,
    },
    {
      id: 'finance',
      label: 'Finance',
      hint: 'Income, expenses and loans',
      shortcut: 'R',
      icon: <ReceiptText className="h-4 w-4" />,
    },
    {
      id: 'upgrades',
      label: 'Upgrades',
      hint: 'Auto-dispatch and other business upgrades',
      shortcut: 'T',
      icon: <Rocket className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <HudBar onOpenHelp={() => setHelpOpen(true)} />

      {/* Navigation: a tab strip under the header on desktop, a floating thumb-reach bar on phones */}
      {isMobile ? (
        <MobileBottomNav items={navTabs} active={activeTab} onSelect={setActiveTab} />
      ) : (
      <nav
        aria-label={t('Main sections')}
        className="border-b border-slate-800 bg-slate-900/60 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-2">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                data-tour={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                title={`${t(tab.hint)} (${tab.shortcut})`}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {tab.icon}
                <span>{t(tab.label)}</span>
                <kbd
                  className={`hidden rounded border px-1 font-mono text-[10px] leading-4 lg:inline ${
                    isActive ? 'border-sky-300/50 text-sky-100' : 'border-slate-700 text-slate-500'
                  }`}
                >
                  {tab.shortcut}
                </kbd>
                {tab.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                      tab.badgeAlert
                        ? 'bg-rose-500 text-white'
                        : isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-sky-500 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
          <span className="ml-auto hidden whitespace-nowrap pl-3 text-[11px] text-slate-500 xl:inline">
            <kbd className="font-mono">{t('Space')}</kbd>{' '}{t('pause ·')}{' '}<kbd className="font-mono">`</kbd>/
            <kbd className="font-mono">1</kbd>/
            <kbd className="font-mono">2</kbd>/<kbd className="font-mono">3</kbd>{' '}{t('speed')}
          </span>
        </div>
      </nav>
      )}

      <ToastHost />
      <CompanyModal open={needsCompanySetup} mode="setup" onClose={() => undefined} />
      {needsHq && <HqSetupModal open />}
      <BankruptcyModal />
      {/* Held back until setup and the tour are out of the way */}
      {!needsCompanySetup && !needsHq && !tutorialOpen && <ServerEventModal />}

      <GuidedTour
        open={tutorialOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onClose={() => setHelpOpen(false)}
      />

      <MarketEventsBar />

      {/* Decision prompt when a trip event is waiting and the player is elsewhere */}
      {pendingEventsCount > 0 && activeTab !== 'map' && (
        <div className="border-b border-amber-500/30 bg-amber-500/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-amber-200">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              {pendingEventsCount === 1
                ? t('A trip event needs your decision.')
                : `${pendingEventsCount} ${t('trip events need your decision.')}`}
              {speed === 0 && t(' The clock is paused.')}
            </span>
            <button
              onClick={() => setActiveTab('map')}
              className="rounded-md bg-amber-500 px-2.5 py-1 font-semibold text-slate-950 hover:bg-amber-400"
            >
              {t('Open Live Map (E)')}
            </button>
          </div>
        </div>
      )}

      {/* Active View Canvas */}
      <main ref={mainRef} className="mx-auto max-w-7xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 md:pb-8">
        {tipsEnabled && !needsCompanySetup && (
          <div className="mb-5 space-y-3">
            <NextActionBar onNavigate={setActiveTab} />
            <TipsPanel activeTab={activeTab} onNavigate={setActiveTab} />
          </div>
        )}
        <div key={activeTab} className={slide}>
          {activeTab === 'garage' && <FleetAndDispatch />}
          {activeTab === 'dealership' && <DealershipView />}
          {activeTab === 'map' && <FleetMapView />}
          {activeTab === 'finance' && <FinanceLedgerView />}
          {activeTab === 'upgrades' && <UpgradesView />}
        </div>
      </main>
    </div>
  );
}

/** Signed-out visitors only ever see the sign-in gate; the game (and its clock) is not mounted. */
export function App() {
  const t = useT();
  const phase = useAuthStore((s) => s.phase);
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const language = useGameStore((s) => s.language);
  const role = useAuthStore((s) => s.role);
  const forcingLogout = useAuthStore((s) => s.forcingLogout);
  const logoutNotice = useAuthStore((s) => s.logoutNotice);
  const dismissLogoutNotice = useAuthStore((s) => s.dismissLogoutNotice);
  const maintenance = useSystemStore((s) => s.status?.maintenanceMode === true);
  const refreshSystem = useSystemStore((s) => s.refresh);
  const [superuserLogin, setSuperuserLogin] = useState(false);

  // The next signed-out visit during maintenance starts on the maintenance screen again
  useEffect(() => {
    if (phase === 'signed_in') setSuperuserLogin(false);
  }, [phase]);

  // Server notices, maintenance and forced logouts: check regularly and whenever the player comes back
  useEffect(() => {
    if (phase === 'checking') return;
    const check = () => void refreshSystem();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') check();
    };
    check();
    const timer = window.setInterval(check, SYSTEM_POLL_MS);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase, refreshSystem]);

  // Keep the page language in step with the game's: screen readers and the browser's own translator use it
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  // Cloud save: push every minute when something changed, and when the tab is hidden
  useEffect(() => {
    if (phase !== 'signed_in') return;
    const push = () => {
      if (hasUnsyncedChanges()) void useAuthStore.getState().syncNow();
    };
    const timer = window.setInterval(push, AUTOSYNC_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') push();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase]);

  if (phase === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        {t('Loading…')}
      </div>
    );
  }
  // The game (and its clock) is unmounted while the final save goes up
  if (forcingLogout) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-center text-sm text-slate-300">
        {t('Saving your progress before maintenance…')}
      </div>
    );
  }
  if (phase === 'signed_out') {
    return (
      <>
        {logoutNotice && (
          <div role="alert" className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-3 border-b border-amber-500/50 bg-amber-950 px-4 py-3 text-xs font-medium text-amber-100 sm:text-sm">
            <span>
              {logoutNotice === 'saved'
                ? t('Your progress has been saved. You were logged out for scheduled maintenance.')
                : t('You were logged out for scheduled maintenance. Your latest progress could not be uploaded yet: it is kept in this browser and will be restored when you sign in here again.')}
            </span>
            <button onClick={dismissLogoutNotice} className="shrink-0 rounded-md border border-amber-400/50 px-2.5 py-1 text-xs hover:bg-amber-900">
              {t('OK')}
            </button>
          </div>
        )}
        {maintenance && !superuserLogin ? (
          <MaintenanceScreen onSuperuserLogin={() => setSuperuserLogin(true)} />
        ) : (
          <>
            <AuthModal />
            {maintenance && (
              <button onClick={() => setSuperuserLogin(false)} className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-amber-500/40 bg-slate-900 px-3 py-2 text-xs font-semibold text-amber-300">
                {t('Maintenance is on · Back to the maintenance screen')}
              </button>
            )}
          </>
        )}
      </>
    );
  }
  // A player is never shown the game during maintenance; the status check above is already signing them out
  if (maintenance && role !== 'superuser') return <MaintenanceScreen onSuperuserLogin={() => void useAuthStore.getState().forceLogout()} />;
  return <GameApp />;
}

export default App;
