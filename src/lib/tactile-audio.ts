"use client";

export type TactileSoundKind = "tick" | "detent" | "flip" | "sealLock" | "fracture" | "pulse";

let sharedCtx: AudioContext | null = null;
let soundEnabled = false;
let lastTickAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!soundEnabled) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function isTactileSoundEnabled(): boolean {
  return soundEnabled;
}

export function setTactileSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem("ep-sound", enabled ? "on" : "off");
    } catch {
      // Ignore storage failures
    }
  }
  if (enabled) {
    const ctx = getAudioContext();
    if (ctx) {
      playTactileFeedback("tick", 0);
    }
  }
}

export function hydrateTactileSound(): boolean {
  if (typeof window === "undefined") return false;
  try {
    soundEnabled = window.localStorage.getItem("ep-sound") === "on";
  } catch {
    soundEnabled = false;
  }
  return soundEnabled;
}

/**
 * Triggers zero-asset Web Audio synthesis + mobile haptic pulse when enabled.
 */
export function playTactileFeedback(kind: TactileSoundKind, vibrateMs = 6): void {
  if (typeof window === "undefined") return;

  if (
    vibrateMs > 0 &&
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    try {
      navigator.vibrate(vibrateMs);
    } catch {
      // Ignore unsupported haptic calls
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  if (kind === "tick" && now - lastTickAt < 0.045) return;
  if (kind === "tick") lastTickAt = now;

  try {
    if (kind === "tick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1420, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.018);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.026);
      return;
    }

    if (kind === "detent") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.03);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
      return;
    }

    if (kind === "flip") {
      const length = Math.floor(ctx.sampleRate * 0.085);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + 0.075);
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (kind === "sealLock") {
      const freqs = [440, 659.25];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.035);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.035);
        gain.gain.linearRampToValueAtTime(0.055, now + idx * 0.035 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.035 + 0.34);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.035);
        osc.stop(now + idx * 0.035 + 0.36);
      });
      return;
    }

    if (kind === "fracture") {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(142, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + 0.19);
      osc2.frequency.setValueAtTime(151, now);
      osc2.frequency.exponentialRampToValueAtTime(79, now + 0.19);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(640, now);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.22);
      osc2.stop(now + 0.22);
      return;
    }

    // Subtle rising pulse for press-and-hold interactions
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {
    // Ignore audio synthesis errors on locked contexts
  }
}
