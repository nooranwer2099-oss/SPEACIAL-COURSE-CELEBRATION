/**
 * Procedural Web Audio API Sound Design Engine for Special Course 2026.
 * Generates 100% synthetic studio-grade sound effects with zero external audio files:
 * - Silky stereo whooshes on scene transitions
 * - Festive New Year firework whistles, cushioned shell pops & sparkling crackles
 * - Magical celestial star twinkles & ascending pentatonic chimes
 * - Crisp tactile touch-button feedback & camera shutter snap
 * - Dreamy, gentle New Year celebration shimmer atmosphere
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
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private unlocked = false;
  private wantsAmbience = false;
  private ambienceNodes: {
    gain: GainNode;
    oscillators: OscillatorNode[];
    shimmerTimer: number | null;
  } | null = null;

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
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.85, now, 0.035);
    }
    if (nextMuted) {
      this.teardownAmbienceNodes();
    } else if (this.wantsAmbience) {
      this.startAmbience();
    }
    this.notify();
  }

  public toggleMute(): boolean {
    this.unlock();
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playMagicChime(0.65);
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
   * Unlocks & resumes the Web Audio context cleanly on any user gesture,
   * automatically starting queued New Year ambience once running.
   */
  public unlock(): void {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (this.wantsAmbience && !this.muted && !this.ambienceNodes) {
            this.startAmbience();
          }
        })
        .catch(() => {
          // Will resume on next explicit user gesture
        });
    } else if (this.wantsAmbience && !this.muted && !this.ambienceNodes) {
      this.startAmbience();
    }
  }

  /**
   * Runs an audio synthesis callback once AudioContext is running,
   * never silently dropping the first sound during async ctx.resume().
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

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.45));
    }
    this.pinkNoiseBuffer = buffer;
    return buffer;
  }

  private getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.whiteNoiseBuffer && this.whiteNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.whiteNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 1.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuffer = buffer;
    return buffer;
  }

  /** Crisp, tactile touch-button tap sound (crystal click + subtle body) */
  public playUiTap(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const body = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1040, now);
      osc.frequency.exponentialRampToValueAtTime(1560, now + 0.04);

      body.type = 'triangle';
      body.frequency.setValueAtTime(340, now);
      body.frequency.exponentialRampToValueAtTime(190, now + 0.045);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.35, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);

      osc.connect(gain);
      body.connect(bodyGain);
      bodyGain.connect(gain);
      gain.connect(out);

      osc.start(now);
      body.start(now);
      osc.stop(now + 0.095);
      body.stop(now + 0.095);
    });
  }

  /** Silky cinematic air whoosh for scene transitions and launching the show */
  public playWhoosh(direction: 'in' | 'next' | 'prev' = 'next'): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.2, now);

      const startFreq = direction === 'prev' ? 1650 : 240;
      const peakFreq = direction === 'in' ? 2750 : 2100;
      const endFreq = direction === 'prev' ? 260 : 420;
      const dur = direction === 'in' ? 0.56 : 0.36;

      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(peakFreq, now + dur * 0.42);
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(direction === 'in' ? 0.36 : 0.25, now + dur * 0.34);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      // Subtle stereo sweep for spacious feel
      const targetNode: AudioNode =
        typeof ctx.createStereoPanner === 'function'
          ? (() => {
              const panner = ctx.createStereoPanner();
              const panStart = direction === 'prev' ? 0.45 : -0.45;
              panner.pan.setValueAtTime(panStart, now);
              panner.pan.linearRampToValueAtTime(-panStart, now + dur);
              panner.connect(out);
              return panner;
            })()
          : out;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(targetNode);

      src.start(now);
      src.stop(now + dur + 0.05);

      // Magical sparkle tail on launch whoosh
      if (direction === 'in') {
        this.playMagicChime(0.75, 0.14);
      }
    });
  }

  /** Delicate celestial star twinkle shimmer (celesta/bell harmonic) */
  public playStarTwinkle(intensity = 0.75, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const baseFreq =
        PENTATONIC_SCALE_HZ[5 + Math.floor(Math.random() * (PENTATONIC_SCALE_HZ.length - 5))];

      [1, 2.0, 3.01].forEach((harmonic, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(baseFreq * harmonic, start);

        const peak = (0.095 * intensity) / (idx + 1);
        const decay = idx === 0 ? 0.58 : 0.26;

        gain.gain.setValueAtTime(0.0005, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + decay);

        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + decay + 0.03);
      });
    });
  }

  /** Magical 3-note fairy/celesta sparkle chime for celebratory moments */
  public playMagicChime(intensity = 0.8, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const triad = [1046.5, 1318.51, 1567.98, 2093.0];
      triad.forEach((freq, idx) => {
        const t = start + idx * 0.048;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0005, t);
        gain.gain.linearRampToValueAtTime(0.085 * intensity, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.55);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    });
  }

  /** Staggered musical marimba-crystal pop synced to each 3D pixel letter landing */
  public playLetterPop(letterIndex: number, delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;
      const freq = getLetterChimeFrequency(letterIndex);

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.94, start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.028);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.26, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.25);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(out);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 0.28);
      overtone.stop(start + 0.28);
    });
  }

  /** Golden-white sunburst flare + diagonal glossy light sweep arpeggio */
  public playSunburstShimmer(delaySec = 0): void {
    this.withAudio((ctx, out) => {
      const start = ctx.currentTime + delaySec;

      const notes = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32];
      notes.forEach((freq, i) => {
        const t = start + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.095, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0007, t + 0.78);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.82);
      });

      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3000, start);
      filter.frequency.exponentialRampToValueAtTime(6800, start + 0.48);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, start);
      nGain.gain.linearRampToValueAtTime(0.09, start + 0.14);
      nGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      src.start(start);
      src.stop(start + 0.6);
    });
  }

  /** Soft firework rocket ascending whistle */
  public playFireworkLaunch(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(6.5, now);
      filter.frequency.setValueAtTime(580, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.34);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
      src.stop(now + 0.4);
    });
  }

  /** Crisp, festive firework pop + multi-spark New Year ember crackle */
  public playFireworkBurst(pan = 0, scale = 1): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const targetNode: AudioNode =
        typeof ctx.createStereoPanner === 'function'
          ? (() => {
              const panner = ctx.createStereoPanner();
              panner.pan.setValueAtTime(Math.max(-0.8, Math.min(0.8, pan)), now);
              panner.connect(out);
              return panner;
            })()
          : out;

      // 1. Cushioned warm low shell pop
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(175 + Math.random() * 45, now);
      popOsc.frequency.exponentialRampToValueAtTime(40, now + 0.17);

      popGain.gain.setValueAtTime(0.001, now);
      popGain.gain.linearRampToValueAtTime(0.32 * scale, now + 0.006);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      popOsc.connect(popGain);
      popGain.connect(targetNode);
      popOsc.start(now);
      popOsc.stop(now + 0.24);

      // 2. Airy burst bloom
      const burstSrc = ctx.createBufferSource();
      burstSrc.buffer = this.getPinkNoiseBuffer(ctx);
      const burstFilter = ctx.createBiquadFilter();
      burstFilter.type = 'bandpass';
      burstFilter.Q.setValueAtTime(1.0, now);
      burstFilter.frequency.setValueAtTime(2100, now);
      burstFilter.frequency.exponentialRampToValueAtTime(520, now + 0.36);

      const burstGain = ctx.createGain();
      burstGain.gain.setValueAtTime(0.001, now);
      burstGain.gain.linearRampToValueAtTime(0.24 * scale, now + 0.012);
      burstGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      burstSrc.connect(burstFilter);
      burstFilter.connect(burstGain);
      burstGain.connect(targetNode);
      burstSrc.start(now);
      burstSrc.stop(now + 0.44);

      // 3. Crisp high-frequency festive firework crackles + sparkling ember chimes
      const whiteBuf = this.getWhiteNoiseBuffer(ctx);
      for (let i = 0; i < 6; i++) {
        const t = now + 0.065 + i * 0.052 + Math.random() * 0.038;

        // Crisp micro-crackle snap
        const snapSrc = ctx.createBufferSource();
        snapSrc.buffer = whiteBuf;
        const snapFilter = ctx.createBiquadFilter();
        snapFilter.type = 'highpass';
        snapFilter.frequency.setValueAtTime(3600 + Math.random() * 2400, t);

        const snapGain = ctx.createGain();
        snapGain.gain.setValueAtTime(0.0005, t);
        snapGain.gain.linearRampToValueAtTime(0.075 * scale, t + 0.003);
        snapGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.036);

        snapSrc.connect(snapFilter);
        snapFilter.connect(snapGain);
        snapGain.connect(targetNode);
        snapSrc.start(t, Math.random() * 0.4, 0.045);

        // Delicate star chime glint
        if (i % 2 === 0) {
          const sparkOsc = ctx.createOscillator();
          const sparkGain = ctx.createGain();
          sparkOsc.type = 'triangle';
          sparkOsc.frequency.setValueAtTime(1900 + Math.random() * 2200, t);

          sparkGain.gain.setValueAtTime(0.0005, t);
          sparkGain.gain.linearRampToValueAtTime(0.04 * scale, t + 0.005);
          sparkGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.08);

          sparkOsc.connect(sparkGain);
          sparkGain.connect(targetNode);
          sparkOsc.start(t);
          sparkOsc.stop(t + 0.09);
        }
      }
    });
  }

  /** Warm celebratory trophy & achievement chord chime (Scene 3) */
  public playTrophyFanfare(cefrStepCount = 0): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1174.66];
      chord.forEach((freq, i) => {
        const t = now + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);

        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.95);
      });

      for (let i = 0; i < cefrStepCount; i++) {
        this.playLetterPop(i + 2, 0.16 + i * 0.095);
      }
    });
  }

  /** Magical gift box lid pop & shimmering harp glissando (Scene 4) */
  public playGiftOpen(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;

      const popStart = now + 0.25;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, popStart);
      osc.frequency.exponentialRampToValueAtTime(780, popStart + 0.09);

      gain.gain.setValueAtTime(0.001, popStart);
      gain.gain.linearRampToValueAtTime(0.18, popStart + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, popStart + 0.15);

      osc.connect(gain);
      gain.connect(out);
      osc.start(popStart);
      osc.stop(popStart + 0.17);

      const notes = [659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((freq, idx) => {
        const t = now + 0.36 + idx * 0.055;
        const chime = ctx.createOscillator();
        const cGain = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq, t);

        cGain.gain.setValueAtTime(0.001, t);
        cGain.gain.linearRampToValueAtTime(0.095, t + 0.014);
        cGain.gain.exponentialRampToValueAtTime(0.0007, t + 0.68);

        chime.connect(cGain);
        cGain.connect(out);
        chime.start(t);
        chime.stop(t + 0.72);
      });
    });
  }

  /** Crisp camera snapshot click + magical chime confirmation */
  public playCameraShutter(): void {
    this.withAudio((ctx, out) => {
      const now = ctx.currentTime;
      [0, 0.045].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.getWhiteNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(idx === 0 ? 3100 : 2100, now + offset);
        filter.Q.setValueAtTime(2.0, now + offset);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.24, now + offset + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        src.start(now + offset);
        src.stop(now + offset + 0.05);
      });

      this.playMagicChime(0.75, 0.09);
    });
  }

  /** Soft, airy New Year celebratory shimmer atmosphere pad */
  public startAmbience(): void {
    this.wantsAmbience = true;
    if (this.ambienceNodes || this.muted) return;

    this.withAudio((ctx, out) => {
      if (this.ambienceNodes || this.muted || !this.wantsAmbience) return;
      const now = ctx.currentTime;

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.linearRampToValueAtTime(0.058, now + 1.1);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(860, now);

      lowpass.connect(padGain);
      padGain.connect(out);

      const freqs = [130.81, 196.0, 293.66, 329.63];
      const oscillators: OscillatorNode[] = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx < 2 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

        const individualGain = ctx.createGain();
        individualGain.gain.setValueAtTime(idx < 2 ? 0.35 : 0.17, now);

        osc.connect(individualGain);
        individualGain.connect(lowpass);
        osc.start(now);
        return osc;
      });

      const shimmerTimer = window.setInterval(() => {
        if (!this.muted && this.wantsAmbience) {
          this.playStarTwinkle(0.42);
        }
      }, 1750);

      this.ambienceNodes = { gain: padGain, oscillators, shimmerTimer };
    });
  }

  private teardownAmbienceNodes(): void {
    if (!this.ambienceNodes) return;
    const { gain, oscillators, shimmerTimer } = this.ambienceNodes;
    this.ambienceNodes = null;

    if (shimmerTimer !== null) {
      window.clearInterval(shimmerTimer);
    }

    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.1);
      } catch {
        // Ignore teardown errors
      }
      window.setTimeout(() => {
        oscillators.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Already stopped
          }
        });
      }, 280);
    }
  }

  public stopAmbience(): void {
    this.wantsAmbience = false;
    this.teardownAmbienceNodes();
  }
}

export const soundEngine = new SoundDesignEngine();
