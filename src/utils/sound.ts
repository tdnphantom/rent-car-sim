/**
 * Tiny synthesized sound kit built on the Web Audio API.
 * No audio files: every effect is generated from oscillators / noise at play time.
 */

const MUTE_STORAGE_KEY = 'rent-car-sim:muted';
const MASTER_VOLUME = 0.5;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = readStoredMute();
const listeners = new Set<() => void>();

function readStoredMute(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ctx.destination);
  }
  // Browsers start contexts suspended until a user gesture; resuming is a no-op afterwards.
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call once from a user gesture so later, tick-driven sounds are allowed to play. */
export function unlockAudio(): void {
  getContext();
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* storage unavailable: keep in-memory state only */
  }
  listeners.forEach((fn) => fn());
}

export function toggleMuted(): void {
  setMuted(!muted);
}

/** For React's useSyncExternalStore. */
export function subscribeMuted(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  start?: number; // seconds offset from now
  duration: number;
  gain: number;
  attack?: number;
}

function tone(ac: AudioContext, out: AudioNode, o: ToneOptions): void {
  const t0 = ac.currentTime + (o.start ?? 0);
  const attack = o.attack ?? 0.005;
  const osc = ac.createOscillator();
  const env = ac.createGain();

  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(o.freq, t0);
  if (o.endFreq) osc.frequency.exponentialRampToValueAtTime(o.endFreq, t0 + o.duration);

  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(o.gain, t0 + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + o.duration);

  osc.connect(env).connect(out);
  osc.start(t0);
  osc.stop(t0 + o.duration + 0.02);
}

function noiseBurst(ac: AudioContext, out: AudioNode, duration: number, gain: number, start = 0): void {
  const t0 = ac.currentTime + start;
  const length = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 3200;
  const env = ac.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter).connect(env).connect(out);
  src.start(t0);
}

/** Avoid stacking the same effect many times within one burst of ticks. */
const lastPlayed: Record<string, number> = {};
function throttled(key: string, minGapMs: number): boolean {
  const now = performance.now();
  if (now - (lastPlayed[key] ?? 0) < minGapMs) return true;
  lastPlayed[key] = now;
  return false;
}

function withOutput(key: string, minGapMs: number, play: (ac: AudioContext, out: AudioNode) => void): void {
  if (muted || throttled(key, minGapMs)) return;
  const ac = getContext();
  if (!ac || !master) return;
  play(ac, master);
}

/** Subtle tick for buttons and tabs. */
export function playClick(): void {
  withOutput('click', 30, (ac, out) => {
    tone(ac, out, { freq: 1800, endFreq: 900, type: 'triangle', duration: 0.045, gain: 0.08, attack: 0.002 });
  });
}

/** Cash-register "ka-ching" for a completed rental payout. */
export function playCashRegister(): void {
  withOutput('cash', 250, (ac, out) => {
    // Drawer/key mechanism
    noiseBurst(ac, out, 0.05, 0.12);
    tone(ac, out, { freq: 220, endFreq: 110, type: 'square', duration: 0.06, gain: 0.05, attack: 0.002 });
    // Two bell strikes, each with an inharmonic partial for a metallic ring
    const bells: Array<[number, number]> = [
      [1318.5, 0.07], // E6
      [1760.0, 0.16], // A6
    ];
    for (const [f, start] of bells) {
      tone(ac, out, { freq: f, type: 'sine', start, duration: 0.6, gain: 0.16 });
      tone(ac, out, { freq: f * 2.76, type: 'sine', start, duration: 0.25, gain: 0.04 });
    }
  });
}

/** Soft two-pulse descending alert for GPS warnings. */
export function playAlert(): void {
  withOutput('alert', 800, (ac, out) => {
    tone(ac, out, { freq: 784, type: 'sine', duration: 0.22, gain: 0.12, attack: 0.02 });
    tone(ac, out, { freq: 587, type: 'sine', start: 0.24, duration: 0.32, gain: 0.12, attack: 0.02 });
  });
}

/** Gentle rising three-note chime for seasonal / market news. */
export function playNews(): void {
  withOutput('news', 1500, (ac, out) => {
    const notes: Array<[number, number]> = [
      [523.25, 0], // C5
      [659.25, 0.12], // E5
      [783.99, 0.24], // G5
    ];
    for (const [f, start] of notes) {
      tone(ac, out, { freq: f, type: 'triangle', start, duration: 0.35, gain: 0.09, attack: 0.01 });
    }
  });
}
