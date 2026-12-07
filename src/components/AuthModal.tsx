import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useT } from '../i18n/useT';
import { LanguageToggle } from './LanguageToggle';
import { CardStyleToggle } from './CardStyleToggle';
import {
  Car,
  CloudUpload,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
  Lock,
  LogIn,
  MapPinned,
  Tags,
  CalendarClock,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { getTheme, subscribeTheme, toggleTheme } from '../utils/theme';
import { getCardStyle } from '../utils/cardStyle';

/** How long the ticket takes to tear apart; with reduced motion it only fades (see ticket.css) */
const TEAR_MS = 550;
const TEAR_FADE_MS = 150;

const FEATURES = [
  { icon: MapPinned, title: 'Live GPS dispatch', text: 'Watch every rental follow real roads across Java, rush hour included.' },
  { icon: Tags, title: 'New & used dealers', text: 'Buy cash or finance. Cheaper used cars trade income for price.' },
  { icon: CalendarClock, title: 'Seasonal events', text: 'Fuel hikes, Lebaran rushes and floods keep the market moving.' },
  { icon: CloudUpload, title: 'Cloud saves', text: 'Your fleet follows you from desktop to phone.' },
];

const fieldClass =
  'w-full rounded-lg border border-slate-700/80 bg-slate-950/60 py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder:text-slate-600 transition focus:border-sky-500 focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500/25';

/** Full-page sign-in / create-account screen shown until a session exists. */
export const AuthModal: React.FC = () => {
  const t = useT();
  const signIn = useAuthStore((s) => s.signIn);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [isTearing, setIsTearing] = useState(false);
  const usernameRef = useRef<HTMLInputElement | null>(null);
  const theme = useSyncExternalStore(subscribeTheme, getTheme);

  const isRegister = mode === 'register';
  // The rest of the form unfolds once there is a name. It stays in the page so password managers can fill it.
  const showSecret = username.trim() !== '' || password !== '';
  // One field at a time: confirmation waits until a password is being typed
  const showConfirm = password !== '' || confirm !== '';

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  /** The 3D ticket tears along its perforation before the game opens; the 2D style goes straight in */
  const tear = () =>
    new Promise<void>((done) => {
      if (getCardStyle() !== 'ticket') return done();
      setIsTearing(true);
      const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.setTimeout(done, quick ? TEAR_FADE_MS : TEAR_MS);
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (isRegister && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(mode, username.trim(), password, tear);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setConfirm('');
  };

  return (
    <div className="relative flex min-h-screen items-center overflow-hidden bg-slate-950">
      <LanguageToggle className="absolute right-16 top-4 z-20" />
      {/* Backdrop: soft colour glows over a faint grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="fx-glow absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-sky-600/20 blur-3xl" />
        <div className="fx-glow absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="fx-glow absolute bottom-1/3 left-1/3 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>

      <button
        onClick={toggleTheme}
        className="absolute right-4 top-4 z-10 rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-slate-300 backdrop-blur hover:bg-slate-800"
        aria-label={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
        title={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
      >
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Hero */}
        <section className="auth-rise">
          <div className="flex items-center gap-3">
            <div className="auth-logo flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-lg shadow-sky-900/50">
              <Car className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-100">{t('Rent Car Manager')}</p>
              <p className="text-xs text-slate-400">{t('Fleet & Leasing Simulator')}</p>
            </div>
          </div>

          <h1 className="mt-8 text-balance text-3xl font-extrabold leading-tight tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
            {t('Build a car rental')}
            <span className="block bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
              {t('empire across Java Island.')}
            </span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
            {t('Pick your starter background, get a free car, grow your fleet, keep customers happy and stay ahead of the loan payments.')}
          </p>

          <ul className="mt-8 hidden gap-3 sm:grid sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <li
                key={title}
                style={{ animationDelay: `${250 + i * 110}ms` }}
                className="auth-feature stub-tilt rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 backdrop-blur transition hover:border-slate-700"
              >
                <Icon className="auth-feature-icon h-4 w-4 text-sky-400" />
                <p className="mt-2 text-sm font-semibold text-slate-200">{t(title)}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{t(text)}</p>
              </li>
            ))}
          </ul>

          {/* Animated road */}
          <div aria-hidden="true" className="relative mt-8 hidden h-14 overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/60 sm:block">
            <div className="auth-road absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2" />
            <div className="auth-drive absolute top-1/2 -translate-y-[60%]">
              <Car className="h-7 w-7 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
            </div>
          </div>
        </section>

        {/* Form card */}
        <section className="auth-rise [animation-delay:120ms]">
          <div
            inert={isTearing}
            className={`auth-card auth-ticket stub-tilt ${isTearing ? 'is-tearing' : ''} rounded-2xl border border-slate-700/60 bg-slate-900/70 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8`}
          >
            <div className="tear-top">
              <h2 className="text-xl font-bold text-slate-100">{isRegister ? t('Create your account') : t('Welcome back')}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {isRegister ? t('Your company is saved to the cloud.') : t('Sign in to continue managing your fleet.')}
            </p>
            </div>

            <div className="tear-bottom">
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-950/70 p-1" role="tablist">
              {(['login', 'register'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    mode === m
                      ? 'bg-slate-800 text-slate-100 shadow ring-1 ring-slate-700'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {m === 'login' ? t('Sign in') : t('Create account')}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-5">
              <label className="block text-xs font-medium text-slate-300">
                {t('Username')}
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    ref={usernameRef}
                    className={fieldClass}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('your_username')}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                  />
                </div>
              </label>

              <div
                inert={!showSecret}
                className={`auth-unfold grid transition-[grid-template-rows,opacity] duration-500 ease-in-out motion-reduce:transition-none ${
                  showSecret ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                {/* -mx/px leaves room for the focus rings inside the clipped box */}
                <div className="-mx-1 overflow-hidden px-1">
                  <div className="space-y-4 pb-0.5 pt-4">
                    <label className="block text-xs font-medium text-slate-300">
                      {t('Password')}
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                          className={`${fieldClass} pr-10`}
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete={isRegister ? 'new-password' : 'current-password'}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-300"
                          aria-label={showPassword ? t('Hide password') : t('Show password')}
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </label>

                    {isRegister && (
                      <div
                        inert={!showConfirm}
                        className={`auth-unfold !mt-0 grid transition-[grid-template-rows,opacity] duration-500 ease-in-out motion-reduce:transition-none ${
                          showConfirm ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="-mx-1 overflow-hidden px-1">
                          <div className="pb-0.5 pt-4">
                            <label className="block text-xs font-medium text-slate-300">
                              {t('Confirm password')}
                              <div className="relative mt-1.5">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <input
                                  className={fieldClass}
                                  type={showPassword ? 'text' : 'password'}
                                  value={confirm}
                                  onChange={(e) => setConfirm(e.target.value)}
                                  placeholder="••••••••"
                                  autoComplete="new-password"
                                  required
                                />
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {isRegister && (
                      <p className="rounded-lg bg-slate-950/50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
                        {t('Username: 3–24 letters, digits,')}{' '}<span className="font-mono text-slate-400">_ . -</span>{t('. Password: at least 6 characters. Forgot it later? Ask the admin to reset it.')}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
                >
                  {t(error)}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="auth-submit mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-900/40 transition hover:from-sky-400 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-sky-400/50 disabled:cursor-wait disabled:opacity-70"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isRegister ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {busy ? t('Please wait…') : isRegister ? t('Create account & start') : t('Sign in')}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              {isRegister ? t('Already have an account?') : t('New here?')}{' '}
              <button
                type="button"
                onClick={() => switchMode(isRegister ? 'login' : 'register')}
                className="font-semibold text-sky-400 hover:text-sky-300"
              >
                {isRegister ? t('Sign in') : t('Create an account')}
              </button>
            </p>
            <CardStyleToggle choice className="mt-4 border-t border-slate-800 pt-4" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
