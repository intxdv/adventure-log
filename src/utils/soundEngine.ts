import { useSyncExternalStore } from 'react';

const MUTE_STORAGE_KEY = 'adventure_sfx_muted';
const MASTER_SFX_GAIN = 1.7;

let audioCtx: AudioContext | null = null;
let masterOutputNode: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let unlockInstalled = false;
let lastActivityAt = 0;
const lastPlayedAt: Record<string, number> = {};
const muteListeners = new Set<() => void>();
const activityListeners = new Set<() => void>();

const readInitialMuted = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

let isMuted = readInitialMuted();

const notifyMuteListeners = () => {
  muteListeners.forEach((fn) => fn());
};

const notifySfxActivity = () => {
  const now = performance.now();
  if (now - lastActivityAt < 55) return;
  lastActivityAt = now;
  activityListeners.forEach((fn) => fn());
};

export const subscribeSfxActivity = (listener: () => void): (() => void) => {
  activityListeners.add(listener);
  return () => {
    activityListeners.delete(listener);
  };
};

const getOutputNode = (ctx: AudioContext): AudioNode => {
  if (masterOutputNode && masterOutputNode.context === ctx) {
    return masterOutputNode;
  }
  const masterGain = ctx.createGain();
  masterGain.gain.value = MASTER_SFX_GAIN;

  if (typeof ctx.createDynamicsCompressor === 'function') {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -5;
    comp.knee.value = 6;
    comp.ratio.value = 4;
    comp.attack.value = 0.002;
    comp.release.value = 0.06;
    masterGain.connect(comp);
    comp.connect(ctx.destination);
  } else {
    masterGain.connect(ctx.destination);
  }

  masterOutputNode = masterGain;
  return masterOutputNode;
};

const getOrCreateAudioCtx = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (audioCtx) return audioCtx;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  audioCtx = new Ctx();
  return audioCtx;
};

const getNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.max(256, Math.floor(ctx.sampleRate * 0.045));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
};

const getRunningContextSync = (): AudioContext | null => {
  if (isMuted) return null;
  const ctx = getOrCreateAudioCtx();
  return ctx && ctx.state === 'running' ? ctx : null;
};

const acquireRunningContext = async (): Promise<AudioContext | null> => {
  if (isMuted) return null;
  const ctx = getOrCreateAudioCtx();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return null;
    }
  }
  return ctx.state === 'running' ? ctx : null;
};

const canFire = (channel: string, cooldownMs: number): boolean => {
  if (cooldownMs <= 0) return true;
  const nowMs = performance.now();
  const prev = lastPlayedAt[channel] ?? 0;
  if (nowMs - prev < cooldownMs) return false;
  lastPlayedAt[channel] = nowMs;
  return true;
};

const scheduleNoiseBurst = (
  ctx: AudioContext,
  startTime: number,
  freq: number,
  q: number,
  peak: number,
  endSec: number
) => {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.0015, endSec * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + endSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(getOutputNode(ctx));
  src.start(startTime);
  src.stop(startTime + endSec + 0.004);
  notifySfxActivity();
};

const scheduleModalBody = (
  ctx: AudioContext,
  startTime: number,
  freq: number,
  peak: number,
  endSec: number
) => {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.0015, endSec * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + endSec);

  osc.connect(gain);
  gain.connect(getOutputNode(ctx));
  osc.start(startTime);
  osc.stop(startTime + endSec + 0.003);
};

export const installAudioUnlock = (): void => {
  if (typeof window === 'undefined' || unlockInstalled) return;
  unlockInstalled = true;

  const unlock = () => {
    try {
      const ctx = getOrCreateAudioCtx();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore autoplay gate errors before explicit interaction
    }
  };

  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('click', unlock, { capture: true, passive: true });
  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('keydown', unlock, { capture: true, passive: true });
};

export const getSfxMuted = (): boolean => isMuted;

export const subscribeSfxMute = (listener: () => void): (() => void) => {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
};

export const useSfxMuted = (): boolean =>
  useSyncExternalStore(subscribeSfxMute, getSfxMuted, () => false);

export const setSfxMuted = (next: boolean): void => {
  if (isMuted === next) return;
  isMuted = next;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  notifyMuteListeners();
};

export const toggleSfxMuted = (): boolean => {
  const next = !isMuted;
  setSfxMuted(next);
  if (!next) {
    void playUiTick('toggle-on');
  }
  return next;
};

/**
 * Tactile CAD combination dial mechanical detent & spin-warp ratchet SFX.
 */
export const playDialDetent = async (
  kind: 'notch' | 'station' | 'ratchet' | 'vault-lock' = 'station',
  intensity = 0
): Promise<void> => {
  try {
    if (kind === 'notch' && !canFire('dial-notch', 14)) return;
    if (kind === 'ratchet' && !canFire('dial-ratchet', 9)) return;

    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const t = Math.min(1, Math.max(0, intensity));

    const freq =
      kind === 'station'
        ? 1850
        : kind === 'vault-lock'
          ? 1250
          : kind === 'ratchet'
            ? 2100 + t * 1400
            : 2900;
    const qVal = kind === 'station' ? 2.2 : kind === 'vault-lock' ? 1.9 : 2.4;
    const peak =
      kind === 'station'
        ? 0.55
        : kind === 'vault-lock'
          ? 0.58
          : kind === 'ratchet'
            ? 0.24 + t * 0.2
            : 0.26;
    const endSec = kind === 'station' ? 0.022 : kind === 'vault-lock' ? 0.028 : 0.014;

    scheduleNoiseBurst(ctx, now, freq * jitter, qVal, peak, endSec);

    if (kind === 'station' || kind === 'vault-lock') {
      scheduleNoiseBurst(
        ctx,
        now,
        (kind === 'vault-lock' ? 3200 : 4200) * jitter,
        3.2,
        kind === 'vault-lock' ? 0.36 : 0.34,
        0.012
      );
    }

    if (kind === 'station' || kind === 'vault-lock') {
      const bodyFreq = kind === 'vault-lock' ? 145 : 310;
      const bodyPeak = kind === 'vault-lock' ? 0.24 : 0.18;
      const bodyEnd = kind === 'vault-lock' ? 0.042 : 0.022;
      scheduleModalBody(ctx, now, bodyFreq * jitter, bodyPeak, bodyEnd);
    }
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Crisp mechanical switch click when expanding the 3D Hero compass into exploded view.
 */
export const playCompassExplode = async (): Promise<void> => {
  try {
    if (!canFire('compass-toggle', 90)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    scheduleNoiseBurst(ctx, now, 3600 * jitter, 3.2, 0.34, 0.008);
    scheduleNoiseBurst(ctx, now + 0.014, 4800 * jitter, 3.6, 0.2, 0.006);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Crisp single click when the 5 compass parts snap back together.
 */
export const playCompassAssemble = async (): Promise<void> => {
  try {
    if (!canFire('compass-toggle', 90)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    scheduleNoiseBurst(ctx, now, 2900 * jitter, 2.5, 0.36, 0.008);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Accelerating bearing ratchet that progressively dampens as the 3D compass dives into the dark void.
 */
export const playCompassWarpStep = async (warpProgress: number): Promise<void> => {
  try {
    if (!canFire('compass-warp', 24)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const w = Math.min(1, Math.max(0, warpProgress));

    // Bearing frequency rises briefly mid-spin then muffles down into dark void
    const muffle = Math.max(0.25, 1 - Math.max(0, w - 0.45) * 1.35);
    const freq = (2400 + Math.sin(w * Math.PI) * 900) * muffle * jitter;
    const peak = (0.18 + Math.sin(w * Math.PI) * 0.16) * (1 - w * 0.55);

    scheduleNoiseBurst(ctx, now, freq, 2.4, Math.max(0.06, peak), 0.015);
    scheduleModalBody(ctx, now, (360 + w * 220) * muffle * jitter, Math.max(0.02, peak * 0.22), 0.014);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Subtle dry UI acoustic ticks for Dial Vault ledger navigation, filters, and modal shutters.
 */
export const playUiTick = async (
  kind: 'ledger' | 'shutter' | 'toggle-on' = 'shutter'
): Promise<void> => {
  try {
    if (kind === 'ledger' && !canFire('ui-ledger', 12)) return;
    if ((kind === 'shutter' || kind === 'toggle-on') && !canFire('ui-shutter', 45)) return;

    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;

    if (kind === 'toggle-on') {
      scheduleNoiseBurst(ctx, now, 3200 * jitter, 2.6, 0.34, 0.007);
      return;
    }

    if (kind === 'ledger') {
      scheduleNoiseBurst(ctx, now, 2250 * jitter, 2.2, 0.42, 0.015);
      scheduleModalBody(ctx, now, 480 * jitter, 0.09, 0.012);
      return;
    }

    scheduleNoiseBurst(ctx, now, 1850 * jitter, 2.0, 0.52, 0.02);
    scheduleNoiseBurst(ctx, now, 3900 * jitter, 3.0, 0.26, 0.011);
    scheduleModalBody(ctx, now, 265 * jitter, 0.16, 0.022);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Delicate agate jewel-bearing micro-tick as the 3D Hero compass needle tracks pointer hover or gyro.
 */
export const playCompassNeedleTick = async (): Promise<void> => {
  try {
    if (!canFire('compass-needle', 42)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;
    scheduleNoiseBurst(ctx, now, 3800 * jitter, 2.8, 0.11, 0.008);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Fine drafting-caliper sweep tick while drawing the 360° reference circle before the compass appears.
 */
export const playDraftingArcTick = async (progress: number): Promise<void> => {
  try {
    if (!canFire('compass-draft', 32)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;
    const p = Math.min(1, Math.max(0, progress));
    const freq = (3200 + Math.sin(p * Math.PI) * 1100) * jitter;
    const peak = 0.13 + Math.sin(p * Math.PI) * 0.09;

    scheduleNoiseBurst(ctx, now, freq, 2.7, peak, 0.009);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Mechanical typewriter keystroke, spacebar, and carriage-return bell for Memo Studio.
 */
export const playTypewriterKey = async (
  kind: 'key' | 'space' | 'return' = 'key'
): Promise<void> => {
  try {
    if (!canFire('typewriter', 16)) return;
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    if (kind === 'return') {
      scheduleNoiseBurst(ctx, now, 1950 * jitter, 2.1, 0.58, 0.015);
      scheduleModalBody(ctx, now, 1760 * jitter, 0.11, 0.095);
      return;
    }

    if (kind === 'space') {
      scheduleNoiseBurst(ctx, now, 1550 * jitter, 1.9, 0.52, 0.014);
      scheduleModalBody(ctx, now, 210 * jitter, 0.16, 0.013);
      return;
    }

    scheduleNoiseBurst(ctx, now, 2450 * jitter, 2.3, 0.58, 0.012);
    scheduleNoiseBurst(ctx, now + 0.002, 4300 * jitter, 3.0, 0.38, 0.008);
    scheduleModalBody(ctx, now, 290 * jitter, 0.14, 0.01);
  } catch {
    // Ignore audio context issues
  }
};

/**
 * Paper fold, postbox slot drop, and delivery indicator chime when sending a memo.
 */
export const playPostboxDrop = async (
  phase: 'fold' | 'drop' | 'chime'
): Promise<void> => {
  try {
    const ctx = getRunningContextSync() ?? (await acquireRunningContext());
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;

    if (phase === 'fold') {
      scheduleNoiseBurst(ctx, now, 1900 * jitter, 1.4, 0.28, 0.032);
      scheduleNoiseBurst(ctx, now + 0.018, 3100 * jitter, 1.8, 0.18, 0.02);
      return;
    }

    if (phase === 'drop') {
      scheduleNoiseBurst(ctx, now, 1400 * jitter, 1.8, 0.34, 0.024);
      scheduleModalBody(ctx, now + 0.006, 175 * jitter, 0.18, 0.035);
      return;
    }

    scheduleModalBody(ctx, now, 660, 0.09, 0.09);
    scheduleModalBody(ctx, now + 0.075, 880, 0.11, 0.14);
    notifySfxActivity();
  } catch {
    // Ignore audio context issues
  }
};
