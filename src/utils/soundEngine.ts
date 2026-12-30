/**
 * Pure-Tone Interactive Web Audio API Sound Engine for Special Course 2026.
 * 100% noise-free (zero white/pink noise buffers, zero background ambience hum).
 * Generates crisp, tactile, studio-clean UI interaction sound effects:
 * - Tactile crystal button taps & feather-light hover micro-ticks
 * - Distinct toggle switch ON/OFF clicks
 * - Uplifting primary CTA confirmation chimes & gentle validation tones
 * - Pure harmonic scene transition glides & celebratory reveal chimes
 */

// Warm C-Major Pentatonic frequencies (Hz) spanning C5 -> C7
export const PENTATONIC_SCALE_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
  1567.98,// G6
  1760.0, // A6
  2093.0, // C7
] as const;

export function getLetterChimeFrequency(letterIndex: number): number {
  const safeIdx = Math.max(0, Math.floor(letterIndex));
  return PENTATONIC_SCALE_HZ[safeIdx % PENTATONIC_SCALE_HZ.length];
}

class SoundDesignEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private muted = false;
  private unlocked = false;
  private lastHoverAt = 0;

  private listeners = new Set<(muted: boolean) => void>();

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.muted);
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.85, now, 0.025);
    }
    this.notify();
  }

  public toggleMute(): boolean {
    this.unlock();
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playToggleSwitch(true);
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.unlocked) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(16, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime);

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  /**
   * Unlocks & resumes the Web Audio context cleanly on any user gesture.
   */
  public unlock(): void {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Will resume on next explicit user gesture
      });
    }
  }

  /**
   * Runs a pure-tone synthesis callback once AudioContext is running,
   * never silently dropping the first interaction sound during async resume.
   */
  private withAudio(fn: (ctx: AudioContext, out: GainNode) => void): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const out = this.masterGain;

    if (ctx.state === 'running') {
      fn(ctx, out);
      return;
    }

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (!this.muted && ctx.state === 'running') {
            fn(ctx, out);
          }
        })
        .catch(() => {});
    }
  }

  /** Feather-light, throttled micro-tick when hovering interactive buttons */
  public playUiHover(): void {
    if (this.muted || !this.unlocked) return;
    const nowMs = Date.now();
    if (nowMs - this.lastHoverAt < 70) return;
    this.lastHoverAt = nowMs;

    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1240, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.022);

      gain.gain.setValueAtTime(0.0006, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    });
  }

  /** Crisp, tactile touch-button tap sound (pure crystal click + warm body) */
  public playUiTap(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const body = ctx.createOscillator();
      const gain = ctx.createGain();
      const bodyGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.036);

      body.type = 'triangle';
      body.frequency.setValueAtTime(360, now);
      body.frequency.exponentialRampToValueAtTime(210, now + 0.042);

      bodyGain.gain.setValueAtTime(0.32, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0007, now + 0.075);

      osc.connect(gain);
      body.connect(bodyGain);
      bodyGain.connect(gain);
      gain.connect(out);

      osc.start(now);
      body.start(now);
      osc.stop(now + 0.085);
      body.stop(now + 0.085);
    });
  }

  /** Clean two-note tactile switch click for toggles, format pills, and theme chips */
  public playToggleSwitch(enabled = true): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const notes = enabled ? [659.25, 1046.5] : [880.0, 587.33];

      notes.forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.13, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.11);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    });
  }

  /** Uplifting crystalline 3-note pop for primary CTAs (Launch, Gift, Replay) */
  public playPrimaryCta(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const triad = [587.33, 880.0, 1174.66];
      triad.forEach((freq, idx) => {
        const t = now + idx * 0.042;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 2 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.26);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    });
  }

  /** Gentle muted wooden double-tap for inline validation feedback (never harsh) */
  public playSoftError(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      [330, 262].forEach((freq, idx) => {
        const t = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.08);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.11);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    });
  }

  /** Pure-tone silky melodic transition glide (ZERO static or noise hiss) */
  public playWhoosh(direction: 'in' | 'next' | 'prev' = 'next'): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const startFreq = direction === 'prev' ? 784 : direction === 'in' ? 440 : 523.25;
      const endFreq = direction === 'prev' ? 523.25 : direction === 'in' ? 1046.5 : 784;
      const dur = direction === 'in' ? 0.26 : 0.16;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

      gain.gain.setValueAtTime(0.0006, now);
      gain.gain.linearRampToValueAtTime(direction === 'in' ? 0.1 : 0.075, now + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      if (direction === 'in') {
        this.playMagicChime(0.65, 0.08);
      }
    });
  }

  /** Delicate pure-tone celestial star twinkle (celesta harmonic, zero noise) */
  public playStarTwinkle(intensity = 0.6, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const baseFreq =
        PENTATONIC_SCALE_HZ[5 + Math.floor(Math.random() * (PENTATONIC_SCALE_HZ.length - 5))];

      [1, 2.0].forEach((harmonic, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * harmonic, start);

        const peak = (0.075 * intensity) / (idx + 1);
        const decay = idx === 0 ? 0.42 : 0.2;

        gain.gain.setValueAtTime(0.0005, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + decay);

        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + decay + 0.02);
      });
    });
  }

  /** Magical pure-tone sparkle chime for celebratory actions (download, copy, reveal) */
  public playMagicChime(intensity = 0.75, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const triad = [1046.5, 1318.51, 1567.98, 2093.0];
      triad.forEach((freq, idx) => {
        const t = start + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0005, t);
        gain.gain.linearRampToValueAtTime(0.075 * intensity, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.42);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    });
  }

  /** Staggered pure-tone marimba-crystal pop synced to each 3D pixel letter landing */
  public playLetterPop(letterIndex: number, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const freq = getLetterChimeFrequency(letterIndex);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.95, start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.024);

      gain.gain.setValueAtTime(0.0008, start);
      gain.gain.linearRampToValueAtTime(0.095, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, start + 0.2);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  /** Pure-tone sunburst arpeggio chime (zero hiss or noise layer) */
  public playSunburstShimmer(delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((freq, i) => {
        const t = start + i * 0.048;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(0.068, t + 0.016);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    });
  }

  /** Warm celebratory trophy chord chime (Scene 3, pure sine/triangle only) */
  public playTrophyFanfare(cefrStepCount = 0): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const t = now + i * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(0.085, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.65);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.68);
      });

      for (let i = 0; i < cefrStepCount; i++) {
        this.playLetterPop(i + 2, 0.16 + i * 0.095);
      }
    });
  }

  /** Pure-tone gift box pop & harp glissando (Scene 4) */
  public playGiftOpen(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const popStart = now + 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, popStart);
      osc.frequency.exponentialRampToValueAtTime(780, popStart + 0.08);

      gain.gain.setValueAtTime(0.0008, popStart);
      gain.gain.linearRampToValueAtTime(0.12, popStart + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0006, popStart + 0.13);

      osc.connect(gain);
      gain.connect(out);
      osc.start(popStart);
      osc.stop(popStart + 0.15);

      const notes = [659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, idx) => {
        const t = now + 0.32 + idx * 0.05;
        const chime = ctx.createOscillator();
        const cGain = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq, t);

        cGain.gain.setValueAtTime(0.0008, t);
        cGain.gain.linearRampToValueAtTime(0.075, t + 0.012);
        cGain.gain.exponentialRampToValueAtTime(0.0006, t + 0.48);

        chime.connect(cGain);
        cGain.connect(out);
        chime.start(t);
        chime.stop(t + 0.52);
      });
    });
  }

  /** Crisp pure-tone camera snap click + confirmation chime (zero white noise) */
  public playCameraShutter(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      [
        { offset: 0, startF: 1850, endF: 920 },
        { offset: 0.048, startF: 1420, endF: 2100 },
      ].forEach(({ offset, startF, endF }) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(startF, t);
        osc.frequency.exponentialRampToValueAtTime(endF, t + 0.032);

        gain.gain.setValueAtTime(0.0008, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.042);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.048);
      });

      this.playMagicChime(0.65, 0.09);
    });
  }

  /** Kept as clean no-ops: zero continuous background drone or noise */
  public playFireworkLaunch(): void {
    // Intentionally silent to keep background 100% noise-free
  }

  public playFireworkBurst(_pan = 0, _scale = 1): void {
    // Intentionally silent to keep background 100% noise-free
  }

  public startAmbience(): void {
    // Intentionally silent: zero background drone/noise
  }

  public stopAmbience(): void {
    // Intentionally silent
  }
}

export const soundEngine = new SoundDesignEngine();
