import type { RarityTierId } from '@musickrillion/shared';

const SFX_STORAGE_KEY = 'musickrillion_sfx_enabled_v1';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSfxEnabled(): boolean {
  try {
    const val = localStorage.getItem(SFX_STORAGE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSfxEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SFX_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

function playTone(
  freq: number,
  duration: number,
  options?: {
    type?: OscillatorType;
    gain?: number;
    delay?: number;
    endFreq?: number;
  }
) {
  if (!isSfxEnabled()) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + (options?.delay ?? 0);
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = options?.type ?? 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  if (options?.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(options.endFreq, now + duration);
  }

  const peak = options?.gain ?? 0.08;
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(peak, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playBubblePop(): void {
  playTone(320, 0.09, { type: 'sine', gain: 0.06, endFreq: 680 });
}

export function playWrongBuzz(): void {
  playTone(195, 0.12, { type: 'sawtooth', gain: 0.05, endFreq: 145 });
  playTone(150, 0.14, { type: 'triangle', gain: 0.05, delay: 0.07, endFreq: 118 });
}

export function playSonarTick(): void {
  playTone(880, 0.08, { type: 'sine', gain: 0.035, endFreq: 860 });
}

export function playUnlockChime(): void {
  playTone(523.25, 0.1, { type: 'square', gain: 0.045 });
  playTone(659.25, 0.14, { type: 'square', gain: 0.045, delay: 0.07 });
}

export function playTriviaResult(correct: boolean): void {
  if (!correct) {
    playWrongBuzz();
    return;
  }
  playTone(523.25, 0.12, { type: 'triangle', gain: 0.08 });
  playTone(659.25, 0.12, { type: 'triangle', gain: 0.08, delay: 0.08 });
  playTone(783.99, 0.22, { type: 'triangle', gain: 0.09, delay: 0.16 });
}

export function playRarityFanfare(tier: RarityTierId): void {
  if (tier === 'miss') {
    playWrongBuzz();
    return;
  }

  if (tier === 'one_in_a_krillion') {
    // Triumphant 8-bit golden arpeggio + deep sparkle
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, {
        type: idx === notes.length - 1 ? 'triangle' : 'square',
        gain: 0.055,
        delay: idx * 0.075,
      });
    });
    return;
  }

  if (tier === 'deep_cut' || tier === 'lado_b') {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      playTone(n, 0.17, { type: 'triangle', gain: 0.07, delay: idx * 0.07 });
    });
    return;
  }

  // Superficie / Hit de Radio / Clásico
  playTone(392, 0.11, { type: 'sine', gain: 0.07, endFreq: 523.25 });
  playTone(587.33, 0.16, { type: 'triangle', gain: 0.07, delay: 0.08 });
}
