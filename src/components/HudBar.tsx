import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Award,
  Building2,
  Menu,
  MessageSquarePlus,
  Car,
  Clock,
  CloudAlert,
  CloudCheck,
  CloudUpload,
  HelpCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Wand2,
  Moon,
  Sun,
  Download,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Upload,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { getCurrentDay, getHourOfDay, getTrafficFactor } from '../engine/simulation';
import { formatClockTime, formatGameDate } from '../utils/time';
import { useGameStore } from '../store/useGameStore';
import type { GameSpeed } from '../types/game';
import { isMuted, subscribeMuted, toggleMuted } from '../utils/sound';
import { accentOnDark } from '../utils/paint';
import { ColorSwatch } from './ColorSwatch';
import { getTheme, subscribeTheme, toggleTheme } from '../utils/theme';
import { useAuthStore } from '../store/useAuthStore';
import { AdminUsersModal } from './AdminUsersModal';
import { CompanyModal } from './CompanyModal';
import { getCityOrNeutral, getPaintColor } from '../engine/simulation';
import { NoTranslate } from './NoTranslate';
import { LanguageToggle } from './LanguageToggle';
import { CardStyleToggle } from './CardStyleToggle';
import { CarVisualsToggle } from './CarVisualsToggle';
import { useT } from '../i18n/useT';
import { useIsMobile } from '../utils/useIsMobile';
import { showToast } from '../utils/toast';
import { CheatToolsModal } from './CheatToolsModal';
import { AnnouncementBanner } from './AnnouncementBanner';
import { AuditAlertBanner } from './AuditAlertBanner';
import { FloodAlertBanner } from './FloodAlertBanner';
import { FeedbackModal } from './FeedbackModal';
import { useSpeedMerge } from './useSpeedMerge';
import { CheatBanner } from './CheatBanner';
import { ConfirmModal } from './ConfirmModal';
import { InfoTip } from './InfoTip';
import { ReputationBreakdown } from './ReputationBreakdown';
import { SettingsModal } from './SettingsModal';

const iconBtn =
  'inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-slate-100';

const MenuItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  tone?: 'default' | 'danger' | 'admin';
}> = ({ icon, label, onClick, tone = 'default' }) => (
  <button
    role="menuitem"
    onClick={onClick}
    className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-800 max-md:min-h-[44px] max-md:text-sm ${
      tone === 'danger' ? 'text-rose-300' : tone === 'admin' ? 'text-amber-300' : 'text-slate-200'
    }`}
  >
    {icon}
    {label}
  </button>
);

/** Rp 2,3 M / Rp 450 jt: short enough for a phone bar */
const formatCompactIDR = (n: number): string => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${Math.round(abs / 1_000_000)} jt`;
  return `${sign}Rp ${Math.round(abs / 1000)} rb`;
};

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

export const HudBar: React.FC<{ onOpenHelp?: () => void }> = ({ onOpenHelp }) => {
  const t = useT();
  const isMobile = useIsMobile();
  const cash = useGameStore((s) => s.cash);
  const reputation = useGameStore((s) => s.reputation);
  const totalHoursElapsed = useGameStore((s) => s.totalHoursElapsed);
  const speed = useGameStore((s) => s.speed);
  const fleetCount = useGameStore((s) => s.fleet.length);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const pressFastSpeed = useGameStore((s) => s.pressFastSpeed);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const importSaveJson = useGameStore((s) => s.importSaveJson);
  const resetGame = useGameStore((s) => s.resetGame);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const muted = useSyncExternalStore(subscribeMuted, isMuted);
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const pick = (action: () => void) => {
    setMenuOpen(false);
    action();
  };
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const username = useAuthStore((s) => s.username);
  const role = useAuthStore((s) => s.role);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const syncError = useAuthStore((s) => s.syncError);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const syncNow = useAuthStore((s) => s.syncNow);
  const signOut = useAuthStore((s) => s.signOut);
  const isSuperuser = role === 'superuser';
  const companyName = useGameStore((s) => s.companyName);
  const companyColor = useGameStore((s) => s.companyColor);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const [companyOpen, setCompanyOpen] = useState(false);
  const closeCompany = useCallback(() => setCompanyOpen(false), []);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const closeFeedback = useCallback(() => setFeedbackOpen(false), []);
  const [adminOpen, setAdminOpen] = useState(false);
  const [cheatsOpen, setCheatsOpen] = useState(false);
  const [signOutBlocked, setSignOutBlocked] = useState(false);
  const closeAdmin = useCallback(() => setAdminOpen(false), []);
  const closeCheats = useCallback(() => setCheatsOpen(false), []);

  const handleSync = async () => {
    const ok = await syncNow();
    flashStatus(ok ? t('Saved to cloud') : t('Sync failed'));
  };

  const handleSignOut = async (force = false) => {
    const done = await signOut(force);
    if (!done) setSignOutBlocked(true);
    else setSignOutBlocked(false);
  };

  const currentDay = getCurrentDay(totalHoursElapsed);
  const hourOfDay = getHourOfDay(totalHoursElapsed);
  const isNight = hourOfDay < 6 || hourOfDay >= 18;
  const isRushHour = getTrafficFactor(totalHoursElapsed) < 0.45;

  const flashStatus = (msg: string) => showToast(msg.toLowerCase().includes('fail') || msg.toLowerCase().includes('gagal') ? 'err' : 'ok', msg);

  const handleExport = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rent-car-save-day${currentDay}.json`;
    link.click();
    URL.revokeObjectURL(url);
    flashStatus(t('Save exported'));
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const res = importSaveJson(raw);
      flashStatus(res.ok ? t('Save restored') : res.error ?? t('Import failed'));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    resetGame();
    flashStatus(t('Game reset'));
  };

  const paint = getPaintColor(companyColor);

  const speedMerge = useSpeedMerge(speed);

  const speedButtons: Array<{
    value: GameSpeed;
    label: string;
    shortcut: string;
    icon: React.ReactNode;
  }> = [
    { value: 0, label: 'Pause', shortcut: 'Space', icon: <Pause className="h-3.5 w-3.5" /> },
    { value: 0.5, label: '½x', shortcut: '`', icon: <Play className="h-3.5 w-3.5 opacity-60" /> },
    { value: 1, label: '1x', shortcut: '1', icon: <Play className="h-3.5 w-3.5" /> },
    { value: 2, label: '2x', shortcut: '2', icon: <FastForward className="h-3.5 w-3.5" /> },
    speed === 8 || speed === 24
      ? { value: speed, label: `${speed}x`, shortcut: '3', icon: <FastForward className="h-3.5 w-3.5" /> }
      : { value: speed === 12 ? 12 : 4, label: speed === 12 ? '12x' : '4x', shortcut: '3', icon: <FastForward className="h-3.5 w-3.5" /> },
  ];
  // While merged, the 2x button has been swallowed by the fast one
  const isMerged = speed === 8 || speed === 24;
  const shownSpeeds = isMerged ? speedButtons.filter((b) => b.value !== 2) : speedButtons;
  const isFastButton = (value: GameSpeed) => value === 4 || value === 8 || value === 12 || value === 24;

  const pressSpeed = (value: GameSpeed) => {
    if (isFastButton(value)) {
      if (!speedMerge.swallowClick()) pressFastSpeed();
    } else setSpeed(value);
  };
  /** Drag handlers and looks for the two buttons of the hidden merge gesture */
  const mergeProps = (value: GameSpeed) =>
    isFastButton(value)
      ? { ...speedMerge.source, style: speedMerge.sourceStyle }
      : value === 2
        ? { ref: speedMerge.targetRef }
        : {};
  const mergeTone = (value: GameSpeed) =>
    value === 8 || value === 24
      ? `speed-merged ${value === 8 ? 'speed-merged-8' : ''} min-w-[4.5rem] justify-center text-white`
      : value === 2 && speedMerge.overTarget ? 'ring-2 ring-violet-400' : '';
  const activeSpeedTone = (value: GameSpeed) =>
    value === 0 ? 'bg-amber-500 text-slate-950' : value === 12 ? 'bg-violet-600 text-white' : value === 8 || value === 24 ? '' : 'bg-sky-600 text-white';

  /** One menu, placed in whichever layout is showing. On phones it also holds the header's tool buttons. */
  const menu = (
    <div ref={menuRef} className="relative" data-tour={isMobile ? 'hud-tools' : undefined}>
      <button
        onClick={() => setMenuOpen((v) => !v)}
        className={`${iconBtn} px-2 max-md:h-10 max-md:w-10 max-md:justify-center ${menuOpen ? 'bg-slate-800' : ''}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        title={t('Menu')}
      >
        <Menu className="h-3.5 w-3.5 max-md:h-5 max-md:w-5" />
        <span className="hidden max-w-[7rem] truncate text-xs font-medium lg:inline">{username}</span>
      </button>
      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-9rem)] w-64 overflow-y-auto overscroll-contain rounded-xl border border-slate-700 bg-slate-900 py-1.5 shadow-xl shadow-black/40 md:max-h-[calc(100dvh-6rem)] md:w-60"
        >
          <p className="px-3.5 pb-1.5 pt-1 text-[11px] text-slate-500">
            {t('Signed in as')}{' '}<span className="font-semibold text-slate-300">{username}</span>
          </p>
          {isMobile && (
            <>
              <MenuItem
                icon={<CloudUpload className="h-4 w-4" />}
                label={syncStatus === 'syncing' ? t('Loading…') : syncStatus === 'error' ? t('Sync failed') : t('Save')}
                onClick={() => pick(() => void handleSync())}
              />
              {onOpenHelp && <MenuItem icon={<HelpCircle className="h-4 w-4" />} label={t('Help')} onClick={() => pick(onOpenHelp)} />}
              <MenuItem icon={<MessageSquarePlus className="h-4 w-4" />} label={t('Feedback')} onClick={() => pick(() => setFeedbackOpen(true))} />
              <MenuItem icon={theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} label={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')} onClick={toggleTheme} />
              <MenuItem icon={muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />} label={muted ? t('Unmute sounds') : t('Mute sounds')} onClick={toggleMuted} />
              <div className="flex items-center justify-between gap-2 px-3.5 py-2">
                <LanguageToggle />
                <CarVisualsToggle />
                <CardStyleToggle />
              </div>
              <div className="my-1 border-t border-slate-800" />
            </>
          )}
          <MenuItem icon={<Settings className="h-4 w-4" />} label={t('Settings')} onClick={() => pick(() => setSettingsOpen(true))} />
          <MenuItem icon={<Building2 className="h-4 w-4" />} label={t('Company, colour & HQ')} onClick={() => pick(() => setCompanyOpen(true))} />
          <div className="my-1 border-t border-slate-800" />
          <MenuItem icon={<Download className="h-4 w-4" />} label={t('Export save file')} onClick={() => pick(handleExport)} />
          <MenuItem icon={<Upload className="h-4 w-4" />} label={t('Import save file')} onClick={() => pick(() => fileInputRef.current?.click())} />
          {isSuperuser && (
            <>
              <div className="my-1 border-t border-slate-800" />
              <MenuItem tone="admin" icon={<ShieldCheck className="h-4 w-4" />} label={t('Players (admin)')} onClick={() => pick(() => setAdminOpen(true))} />
              <MenuItem tone="admin" icon={<Wand2 className="h-4 w-4" />} label={t('Cheat tools')} onClick={() => pick(() => setCheatsOpen(true))} />
            </>
          )}
          <div className="my-1 border-t border-slate-800" />
          <MenuItem tone="danger" icon={<RotateCcw className="h-4 w-4" />} label={t('Start a new game')} onClick={() => pick(() => setConfirmResetOpen(true))} />
          <MenuItem icon={<LogOut className="h-4 w-4" />} label={t('Sign out')} onClick={() => pick(() => void handleSignOut())} />
        </div>
      )}
    </div>
  );

  return (
    <>
      {isMobile ? (
        <div className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950 px-3 py-1.5">
          <div className="-mx-3 -mt-1.5 mb-1.5 empty:hidden">
            <AnnouncementBanner />
          </div>
          {/* Company identity: tap to edit the name, colour and HQ */}
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-800/70 pb-1.5">
            <button
              onClick={() => setCompanyOpen(true)}
              className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2 rounded-lg text-left"
              title={t('Company name and colour')}
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${paint.hex}33`, color: accentOnDark(paint.hex).accent }}
              >
                <Car className="h-5 w-5" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-bold text-slate-100">
                  {companyName ? <NoTranslate>{companyName}</NoTranslate> : t('Rent Car Manager')}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                  <ColorSwatch colorId={companyColor} />
                  <span className="truncate">
                    {t(paint.name)} {t('fleet')}
                    {hqCityId && <> · <NoTranslate>{getCityOrNeutral(hqCityId).name}</NoTranslate> HQ</>}
                  </span>
                </span>
              </span>
            </button>
            {menu}
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <p data-tour="hud-cash" className={`truncate text-sm font-bold ${cash >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                <NoTranslate>{formatCompactIDR(cash)}</NoTranslate>
              </p>
              <p className="truncate text-[10px] font-medium text-slate-300">
                <NoTranslate>{formatGameDate(totalHoursElapsed)}</NoTranslate>
              </p>
              <div className="truncate text-[10px] text-slate-400">
                <ReputationBreakdown className="inline-block align-baseline">
                <span data-tour="hud-reputation" title={t('Reputation')}>
                  <Award className="mr-0.5 inline h-3 w-3 align-[-2px] text-amber-400" />
                  <NoTranslate>{Math.round(reputation)}%</NoTranslate>
                </span>
                </ReputationBreakdown>
                {' · '}
                <span className="font-mono tabular-nums text-slate-300">{formatClockTime(totalHoursElapsed)}</span>
                {' · '}
                <span className={isRushHour ? 'font-bold text-rose-300' : ''} title={isRushHour ? t('Rush hour') : undefined}>
                  {t('· Day').replace('·', '').trim()} <NoTranslate>{currentDay}</NoTranslate>
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <div data-tour="hud-speed" className="flex items-center gap-1" role="group" aria-label={t('Game speed')}>
                {shownSpeeds
                  .filter((b) => b.value !== 0.5)
                  .map((b) => (
                    <button
                      key={isFastButton(b.value) ? 4 : b.value}
                      {...mergeProps(b.value)}
                      onClick={() => pressSpeed(b.value)}
                      aria-label={t(b.label)}
                      aria-pressed={speed === b.value}
                      className={`inline-flex h-10 min-w-9 items-center justify-center rounded-md px-1.5 text-xs font-bold ${
                        speed === b.value ? activeSpeedTone(b.value) : 'bg-slate-800 text-slate-300'
                      } ${mergeTone(b.value)}`}
                    >
                      {b.value === 0 ? b.icon : t(b.label)}
                    </button>
                  ))}
              </div>
            </div>
          </div>
          <AuditAlertBanner />
          <FloodAlertBanner />
          <CheatBanner />
        </div>
      ) : (
        <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
          <AnnouncementBanner />
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            {/* Brand Title */}
            <button
              onClick={() => setCompanyOpen(true)}
              className="group flex items-center gap-2.5 rounded-lg text-left"
              title={t('Company name and colour')}
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: `${getPaintColor(companyColor).hex}33`,
                  color: getPaintColor(companyColor).hex,
                }}
              >
                <Car className="h-5 w-5" />
              </div>
              <div>
                <h1 className="max-w-[12rem] truncate text-sm font-bold tracking-tight text-slate-100 group-hover:text-slate-50">
                  {companyName || t('Rent Car Manager')}
                </h1>
                <p className="text-[11px] text-slate-400">{t(getPaintColor(companyColor).name)}{' '}{t('fleet')}{hqCityId ? <> · <NoTranslate>{getCityOrNeutral(hqCityId).name}</NoTranslate> HQ</> : t(' · Rent Car Manager')}</p>
              </div>
            </button>

            {/* Core KPIs: Cash, Reputation, Fleet Size */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              <div data-tour="hud-cash" className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Wallet className="h-4 w-4 text-emerald-400" />
                <div>
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    {t('Cash')}
                    <InfoTip text={t('Your money. Rentals add to it; cars, fuel, repairs and loan installments take from it.')} />
                  </p>
                  <p
                    className={`text-xs font-bold sm:text-sm ${
                      cash >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    <NoTranslate>{formatIDR(cash)}</NoTranslate>
                  </p>
                </div>
              </div>

              <ReputationBreakdown>
              <div data-tour="hud-reputation" className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Award className="h-4 w-4 text-amber-400" />
                <div>
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    {t('Reputation')}
                    <InfoTip text={t('How much customers trust you. Good trips raise it and bring better-paying bookings; trouble on the road lowers it.')} />
                  </p>
                  <p className="text-xs font-bold text-slate-100 sm:text-sm">
                    {Math.round(reputation)}%{' '}
                    <span className="font-normal text-slate-400">({fleetCount}{' '}{t('units)')}</span>
                  </p>
                </div>
              </div>
              </ReputationBreakdown>

              {/* In-Game Clock & Speed Toggles */}
              <div data-tour="hud-speed" className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
                {isNight ? (
                  <Moon className="h-4 w-4 text-indigo-300" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-300" />
                )}
                <div className="mr-1">
                  <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                    <Clock className="h-3 w-3" />
                    {formatGameDate(totalHoursElapsed)}{' '}{t('· Day')}{' '}{currentDay}
                    {isRushHour && (
                      <span className="rounded bg-rose-500/20 px-1 text-[9px] font-bold text-rose-300">
                        {t('Rush hour')}
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-sm font-bold tabular-nums text-slate-100">
                    {formatClockTime(totalHoursElapsed)} <span className="text-[10px] font-normal text-slate-500">{t('WIB')}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {shownSpeeds.map((btn) => (
                    <button
                      key={isFastButton(btn.value) ? 4 : btn.value}
                      {...mergeProps(btn.value)}
                      onClick={() => pressSpeed(btn.value)}
                      title={`${t(btn.label)} (${btn.shortcut})`}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition ${
                        speed === btn.value ? activeSpeedTone(btn.value) : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      } ${mergeTone(btn.value)}`}
                    >
                      {btn.icon}
                      <span className="hidden md:inline">{t(btn.label)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Everyday buttons stay visible; the rest live in the menu */}
            <div data-tour="hud-tools" className="flex items-center gap-1.5">

              <button
                onClick={() => void handleSync()}
                disabled={syncStatus === 'syncing'}
                className={`${iconBtn} px-2.5 text-xs font-medium disabled:opacity-60 ${
                  syncStatus === 'error' ? 'border-rose-500/40 text-rose-300' : ''
                }`}
                title={
                  syncStatus === 'error'
                    ? `${t('Sync failed')}: ${syncError ?? t('unknown error')}. ${t('Click to retry.')}`
                    : lastSyncedAt
                      ? `${t('Saved to your account at')} ${new Date(lastSyncedAt).toLocaleTimeString()}. ${t('It also saves by itself every minute.')}`
                      : t('Save to your account now (it also saves by itself every minute)')
                }
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : syncStatus === 'error' ? (
                  <CloudAlert className="h-3.5 w-3.5" />
                ) : syncStatus === 'ok' ? (
                  <CloudCheck className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <CloudUpload className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{syncStatus === 'ok' ? t('Saved') : t('Save')}</span>
              </button>

              {onOpenHelp && (
                <button onClick={onOpenHelp} className={`${iconBtn} px-2.5 text-xs font-medium`} title={t('Replay the guided tour')}>
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('Help')}</span>
                </button>
              )}
              <button onClick={() => setFeedbackOpen(true)} className={`${iconBtn} px-2.5 text-xs font-medium`} title={t('Send feedback')}>
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t('Feedback')}</span>
              </button>

              <LanguageToggle />
              <CarVisualsToggle />
              <CardStyleToggle />

              <button
                onClick={toggleTheme}
                className={iconBtn}
                title={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
                aria-label={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
              >
                {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              </button>

              <button
                onClick={toggleMuted}
                className={`${iconBtn} ${muted ? 'text-slate-500' : ''}`}
                title={muted ? t('Sound is off. Click to turn it on') : t('Sound is on. Click to turn it off')}
                aria-label={muted ? t('Unmute sounds') : t('Mute sounds')}
                aria-pressed={muted}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>

              {menu}
            </div>
          </div>
          <AuditAlertBanner />
          <FloodAlertBanner />
          <CheatBanner />
        </header>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleImportFile}
        className="hidden"
      />

      <SettingsModal open={settingsOpen} onClose={closeSettings} />
      <FeedbackModal open={feedbackOpen} onClose={closeFeedback} />
      <CompanyModal open={companyOpen} onClose={closeCompany} mode="edit" />
      {isSuperuser && <AdminUsersModal open={adminOpen} onClose={closeAdmin} />}
      {isSuperuser && <CheatToolsModal open={cheatsOpen} onClose={closeCheats} />}

      <ConfirmModal
        open={signOutBlocked}
        tone="danger"
        title={t('Could not save to the cloud')}
        message="Your latest progress hasn't been uploaded (the server can't be reached). Signing out now will discard it on this device. Stay signed in and press Sync once you're back online, or sign out anyway."
        confirmLabel="Sign out anyway"
        cancelLabel="Stay signed in"
        onConfirm={() => void handleSignOut(true)}
        onCancel={() => setSignOutBlocked(false)}
      />

      <ConfirmModal
        open={confirmResetOpen}
        tone="danger"
        title={t('Reset all progress?')}
        message="Your fleet, loans and ledger will be wiped and you will found a new company, choosing a starter background again. Export a save first if you want to keep this run."
        confirmLabel="Reset game"
        requireText="NEW GAME"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </>
  );
};
