/**
 * Procedural Web Audio folk-horror sound engine for «ЗЫБКА: Скрр-крря».
 * Zero external audio assets required; all textures synthesize on demand.
 */

class ZybkaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private muted = false;
  private initialized = false;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.08;
      this.ambientGain.connect(this.masterGain);

      this.startNovemberWind();
      this.initialized = true;
    } catch {
      // Gracefully ignore audio failure in restricted environments
    }
  }

  private createNoiseBuffer(duration = 2): AudioBuffer | null {
    if (!this.ctx) {
      return null;
    }
    const size = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startNovemberWind(): void {
    if (!this.ctx || !this.ambientGain) {
      return;
    }
    const buffer = this.createNoiseBuffer(3);
    if (!buffer) {
      return;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 210;
    filter.Q.value = 1.6;

    src.connect(filter);
    filter.connect(this.ambientGain);
    src.start();

    this.windSource = src;
    this.windFilter = filter;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.42, this.ctx.currentTime, 0.06);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateAtmosphere(act: number, exhaustion: number): void {
    if (!this.ctx || !this.ambientGain || !this.windFilter || this.muted) {
      return;
    }
    const now = this.ctx.currentTime;
    const baseGain = act === 3 ? 0.14 : act === 5 ? 0.07 : 0.085 + (exhaustion / 100) * 0.06;
    const baseFreq = act === 3 ? 130 : act === 5 ? 360 : 190 + (exhaustion / 100) * 140;
    this.ambientGain.gain.setTargetAtTime(baseGain, now, 0.35);
    this.windFilter.frequency.setTargetAtTime(baseFreq, now, 0.45);
  }

  /** Synthesize the iconic wooden pole creak: «Скрр-крря» */
  public playCreak(direction: -1 | 1, exhaustion: number): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const env = this.ctx.createGain();
    const pan = this.ctx.createStereoPanner();

    osc.type = 'sawtooth';
    const baseFreq = direction < 0 ? 112 : 94;
    const fatigueShift = 1 - (exhaustion / 100) * 0.24;
    osc.frequency.setValueAtTime(baseFreq * fatigueShift, now);
    osc.frequency.exponentialRampToValueAtTime((baseFreq * 1.42) * fatigueShift, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime((baseFreq * 0.78) * fatigueShift, now + 0.32);

    mod.type = 'square';
    mod.frequency.value = 18;
    modGain.gain.value = 28;
    mod.connect(modGain);
    modGain.connect(osc.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 3.2;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    pan.pan.value = direction * 0.35;

    osc.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);

    osc.start(now);
    mod.start(now);
    osc.stop(now + 0.36);
    mod.stop(now + 0.36);
  }

  /** Soft muffled spruce branch scratch against window glass: «Тр-р-р» */
  public playBranchScratch(): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const buffer = this.createNoiseBuffer(0.35);
    if (!buffer) {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.linearRampToValueAtTime(2400, now + 0.15);
    filter.Q.value = 5;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    const pan = this.ctx.createStereoPanner();
    pan.pan.value = -0.65;

    src.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);

    src.start(now);
    src.stop(now + 0.34);
  }

  /** Heavy dull heartbeat thump during sleep paralysis: «Тук-тук» */
  public playHeartbeat(): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const now = this.ctx.currentTime;
    [0, 0.22].forEach((offset, idx) => {
      if (!this.ctx || !this.masterGain) {
        return;
      }
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, now + offset);
      osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.18);

      env.gain.setValueAtTime(0.001, now + offset);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.38 : 0.26, now + offset + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    });
  }

  /** Binaural whisper shimmer for Droma */
  public playWhisper(panSide: -1 | 1): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const buffer = this.createNoiseBuffer(0.9);
    if (!buffer) {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.linearRampToValueAtTime(1650, now + 0.45);
    filter.frequency.linearRampToValueAtTime(680, now + 0.85);
    filter.Q.value = 3.8;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.2);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

    const pan = this.ctx.createStereoPanner();
    pan.pan.value = panSide * 0.78;

    src.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.masterGain);

    src.start(now);
    src.stop(now + 0.9);
  }

  /** Broom sweep swoosh or dispel chime */
  public playSweep(): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const buffer = this.createNoiseBuffer(0.28);
    if (!buffer) {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.26);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.28);
  }

  /** Heavy cast-iron damper clang in Act IV */
  public playIronClang(): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const now = this.ctx.currentTime;
    [180, 312, 487].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) {
        return;
      }
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.42);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(i === 0 ? 0.28 : 0.09, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.46);
    });
  }

  /** Haunting Act V muffled cry hidden inside the wind */
  public playStoveCryIllusion(): void {
    if (!this.ctx || !this.masterGain || this.muted) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(510, now);
    osc.frequency.linearRampToValueAtTime(640, now + 0.45);
    osc.frequency.exponentialRampToValueAtTime(420, now + 1.4);

    filter.type = 'bandpass';
    filter.frequency.value = 780;
    filter.Q.value = 4.5;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.3);
    env.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.9);
  }

  public destroy(): void {
    try {
      this.windSource?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}

export const zybkaAudio = new ZybkaAudioEngine();
