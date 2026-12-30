import type { PowerUpKind } from '../game/types';

const MUTE_STORAGE_KEY = 'the-last-firefly-muted';
const VOLUME_STORAGE_KEY = 'the-last-firefly-volume';

const MAX_CONCURRENT_VOICES = 14;

// Playful nocturnal forest melody (D minor / F major pentatonic)
const MELODY_SEQUENCE: Array<number | null> = [
  587.33, null, 659.25, 698.46, 587.33, null, 523.25, null,
  440.0, null, 523.25, 587.33, 698.46, null, 523.25, null,
  466.16, null, 523.25, 587.33, 440.0, null, 392.0, null,
  440.0, null, 523.25, null, 587.33, null, null, null,
];

const HARMONY_SEQUENCE: Array<number | null> = [
  293.66, null, null, null, 349.23, null, null, null,
  261.63, null, null, null, 349.23, null, null, null,
  233.08, null, null, null, 293.66, null, null, null,
  261.63, null, null, null, 293.66, null, null, null,
];

const BASS_LINE: Array<number | null> = [
  146.83, null, null, null, 146.83, null, 220.0, null,
  174.61, null, null, null, 174.61, null, 130.81, null,
  116.54, null, null, null, 116.54, null, 174.61, null,
  130.81, null, null, null, 146.83, null, null, null,
];

const ORB_CHIMES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbSend: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private volume = 0.75;
  private musicStarted = false;
  private musicTimer: number | null = null;
  private currentStepMs = 228;
  private stepIndex = 0;

  // Audio-reactive music intensity state
  private musicWave = 1;
  private musicCombo = 0;
  private musicHpRatio = 1;
  private musicBoss = false;

  private activeVoices = 0;
  private lastHitSoundTime = 0;
  private lastOrbSoundTime = 0;
  private lastBoltSoundTime = 0;
  private lastDeathSoundTime = 0;
  private lastCircleTouchTime = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
      const savedVol = Number(localStorage.getItem(VOLUME_STORAGE_KEY));
      if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1 && localStorage.getItem(VOLUME_STORAGE_KEY) !== null) {
        this.volume = savedVol;
      }
    } catch {
      this.muted = false;
      this.volume = 0.75;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(value: number): number {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(this.volume.toFixed(2)));
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignore restricted storage errors.
    }
    this.applyMasterGain();
    return this.volume;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;

      this.ctx = new AudioCtor();

      // Master compressor for warm, punchy, distortion-free mix
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.008;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Synthesized stereo forest-hall reverb impulse (tiny CPU cost, huge warmth!)
      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.createReverbImpulse(this.ctx, 1.35, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;
      this.reverbSend.connect(convolver);
      convolver.connect(this.compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.compressor);
      this.musicGain.connect(this.reverbSend);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.compressor);

      // Reusable noise buffer for impacts, bursts & puffs
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 0.55);

      // Subtle night-forest breeze bed
      this.startAmbienceBed();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.musicStarted) {
      this.startMelodicMusic();
    }
  }

  private createReverbImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.5;
      }
    }
    return buffer;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private startAmbienceBed(): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    // Soft seamless filtered wind/forest air texture
    const loopLen = Math.floor(this.ctx.sampleRate * 2.5);
    const buf = this.ctx.createBuffer(2, loopLen, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < loopLen; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 1.8;
      }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignore storage failures.
    }
    this.applyMasterGain();
    return this.muted;
  }

  private applyMasterGain(): void {
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.03);
    }
  }

  private trackVoice(node: OscillatorNode | AudioBufferSourceNode): boolean {
    if (this.activeVoices >= MAX_CONCURRENT_VOICES) return false;
    this.activeVoices++;
    node.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    return true;
  }

  private sendWet(node: AudioNode, wetAmount = 0.4): void {
    if (!this.reverbSend || !this.ctx) return;
    const wet = this.ctx.createGain();
    wet.gain.value = wetAmount;
    node.connect(wet);
    wet.connect(this.reverbSend);
  }

  public playButtonClick(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, 0.25);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playNodeSelect(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      if (!this.trackVoice(osc)) return;
      const gain = this.ctx!.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.085 : 0.04, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.35);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  public playBolt(isCrit: boolean, isTwin: boolean): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastBoltSoundTime < 0.045) return;
    this.lastBoltSoundTime = now;

    const jitter = 0.96 + Math.random() * 0.08;
    const baseFreq = (isCrit ? 1040 : isTwin ? 880 : 680) * jitter;

    // Bright plucked sparkle
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + 0.068);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isCrit ? 0.15 : isTwin ? 0.08 : 0.12, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, 0.18);
    osc.start(now);
    osc.stop(now + 0.11);

    // Extra crisp upper glint on critical bolts
    if (isCrit) {
      const shimmer = this.ctx!.createOscillator();
      if (this.trackVoice(shimmer)) {
        const sg = this.ctx!.createGain();
        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(baseFreq * 1.5, now);
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.075, now + 0.005);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
        shimmer.connect(sg);
        sg.connect(this.sfxGain!);
        this.sendWet(sg, 0.45);
        shimmer.start(now);
        shimmer.stop(now + 0.15);
      }
    }
  }

  public playHit(isCrit: boolean, isChain: boolean, combo: number): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastHitSoundTime < 0.04) return;
    this.lastHitSoundTime = now;

    const comboShift = Math.min(20, combo) * 0.017;
    const freq = (isChain ? 640 : isCrit ? 760 : 360) * (1 + comboShift);

    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const filter = this.ctx!.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isChain ? 2400 : isCrit ? 2200 : 1500;
    const gain = this.ctx!.createGain();
    osc.type = isChain ? 'sawtooth' : isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.48, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isCrit ? 0.2 : 0.115, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.098);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, isCrit || isChain ? 0.35 : 0.15);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playEnemyDefeated(fromBurst: boolean, isHeavy: boolean, isBoss: boolean): void {
    if (!this.canPlaySfx() || (fromBurst && !isBoss)) return;
    const now = this.ctx!.currentTime;
    if (!isBoss && now - this.lastDeathSoundTime < 0.05) return;
    this.lastDeathSoundTime = now;

    if (isBoss) {
      [146.83, 220, 329.63, 440, 659.25, 880].forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = i < 2 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.48, t + 0.65);

        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1600;

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.22 / (i * 0.32 + 1), t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.78);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain!);
        this.sendWet(gain, 0.55);
        osc.start(t);
        osc.stop(t + 0.82);
      });
      return;
    }

    // Soft puff noise burst
    if (this.noiseBuffer) {
      const noise = this.ctx!.createBufferSource();
      if (this.trackVoice(noise)) {
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = isHeavy ? 420 : 1150;
        filter.Q.value = 1.2;
        const ng = this.ctx!.createGain();
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(isHeavy ? 0.16 : 0.065, now + 0.008);
        ng.gain.exponentialRampToValueAtTime(0.0008, now + (isHeavy ? 0.19 : 0.095));
        noise.connect(filter);
        filter.connect(ng);
        ng.connect(this.sfxGain!);
        noise.start(now);
        noise.stop(now + 0.22);
      }
    }

    // Musical pop tone
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = isHeavy ? 'sawtooth' : 'triangle';
    const f = isHeavy ? 195 : 420 + Math.random() * 140;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * (isHeavy ? 0.34 : 0.62), now + (isHeavy ? 0.23 : 0.13));

    const filter = this.ctx!.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isHeavy ? 780 : 1700;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isHeavy ? 0.19 : 0.12, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + (isHeavy ? 0.25 : 0.15));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, 0.26);
    osc.start(now);
    osc.stop(now + (isHeavy ? 0.27 : 0.17));
  }

  public playOrb(combo = 0): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastOrbSoundTime < 0.06) return;
    this.lastOrbSoundTime = now;

    const noteIndex = Math.min(ORB_CHIMES.length - 1, Math.floor(combo / 3));
    const note = ORB_CHIMES[noteIndex];

    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, now);
    osc.frequency.exponentialRampToValueAtTime(note * 1.12, now + 0.1);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, 0.42);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playPowerUpSpawn(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.05;
      const osc = this.ctx!.createOscillator();
      if (!this.trackVoice(osc)) return;
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.25);
      osc.connect(g);
      g.connect(this.sfxGain!);
      this.sendWet(g, 0.48);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  public playPowerUpTriggered(kind: PowerUpKind): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const chords: Record<PowerUpKind, number[]> = {
      rapidFire: [523.25, 659.25, 783.99, 1046.5],
      frost: [659.25, 830.61, 987.77, 1318.5],
      nova: [293.66, 440, 587.33, 880, 1174.66],
      heal: [392.0, 493.88, 587.33, 783.99],
    };
    chords[kind].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = kind === 'nova' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      osc.connect(g);
      g.connect(this.sfxGain!);
      this.sendWet(g, 0.5);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playComboMilestone(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = this.ctx!.createOscillator();
      if (!this.trackVoice(osc)) return;
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain!);
      this.sendWet(g, 0.46);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public updateMusicState(wave: number, combo: number, hpRatio: number, isBoss: boolean): void {
    this.musicWave = wave;
    this.musicCombo = combo;
    this.musicHpRatio = hpRatio;
    this.musicBoss = isBoss;

    // Speed tempo gently up with wave intensity & combo!
    const targetMs = Math.max(
      176,
      Math.round(234 - (wave - 1) * 5.5 - Math.min(20, combo * 0.5) - (isBoss ? 10 : 0))
    );
    if (this.musicStarted && Math.abs(targetMs - this.currentStepMs) >= 10) {
      this.currentStepMs = targetMs;
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
      }
      this.musicTimer = window.setInterval(() => this.playMusicTick(), this.currentStepMs);
    }
  }

  public playShatter(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      if (!this.trackVoice(osc)) return;
      const g = this.ctx!.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, now + 0.24);
      g.gain.setValueAtTime(0.001, now + i * 0.02);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.02 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain!);
      this.sendWet(g, 0.5);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.3);
    });
  }

  public playSanctuaryHeal(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const g = this.ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
    osc.connect(g);
    g.connect(this.sfxGain!);
    this.sendWet(g, 0.45);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playEmberBloom(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    this.sendWet(gain, 0.3);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playLightBurst(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;

    [293.66, 440, 587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.88, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 0.56);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 / (i * 0.6 + 1), now + 0.032);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.78);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.55);
      osc.start(now);
      osc.stop(now + 0.82);
    });

    if (this.noiseBuffer) {
      const noise = this.ctx!.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.36);
      filter.Q.value = 1.4;
      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.038);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.35);
      noise.start(now);
      noise.stop(now + 0.48);
    }
  }

  public playWaveStart(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [293.66, 440, 587.33, 698.46].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.44);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.48);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playBossSpawn(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [
      { f1: 320, f2: 240, t: 0, d: 0.36 },
      { f1: 270, f2: 185, t: 0.4, d: 0.62 },
    ].forEach((n) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f1, now + n.t);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.t + n.d);

      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.28, now + n.t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.6);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    });
  }

  /**
   * Unmistakable monster-touches-firefly/circle sound!
   * Plays on unshielded HP damage, shielded absorb, AND warded mercy-window touches.
   */
  public playCircleHit(shielded: boolean, warded: boolean): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastCircleTouchTime < 0.09) return;
    this.lastCircleTouchTime = now;

    if (warded) {
      // Crisp crystalline ward deflect tick during brief invuln window
      const osc = this.ctx!.createOscillator();
      if (!this.trackVoice(osc)) return;
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.1);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      osc.connect(g);
      g.connect(this.sfxGain!);
      this.sendWet(g, 0.35);
      osc.start(now);
      osc.stop(now + 0.14);
      return;
    }

    if (shielded) {
      // Glassy resonant shield clang
      [392, 587.33].forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.58, now + 0.22);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(i === 0 ? 0.22 : 0.11, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
        osc.connect(g);
        g.connect(this.sfxGain!);
        this.sendWet(g, 0.45);
        osc.start(now);
        osc.stop(now + 0.28);
      });
      return;
    }

    // Unshielded HP damage: deep punchy thump + crunchy dark noise + warning tone!
    const sub = this.ctx!.createOscillator();
    const subGain = this.ctx!.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(165, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.32);

    const lowFilter = this.ctx!.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(680, now);
    lowFilter.frequency.exponentialRampToValueAtTime(140, now + 0.32);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.38, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    sub.connect(lowFilter);
    lowFilter.connect(subGain);
    subGain.connect(this.sfxGain!);
    this.sendWet(subGain, 0.28);
    sub.start(now);
    sub.stop(now + 0.38);

    // Audible impact crunch noise
    if (this.noiseBuffer) {
      const noise = this.ctx!.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nf = this.ctx!.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.value = 520;
      nf.Q.value = 0.9;
      const ng = this.ctx!.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.24, now + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(this.sfxGain!);
      noise.start(now);
      noise.stop(now + 0.18);
    }

    // Subtle descending danger chime so it cuts clearly through the music
    const sting = this.ctx!.createOscillator();
    const sg = this.ctx!.createGain();
    sting.type = 'triangle';
    sting.frequency.setValueAtTime(340, now);
    sting.frequency.exponentialRampToValueAtTime(190, now + 0.24);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.16, now + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
    sting.connect(sg);
    sg.connect(this.sfxGain!);
    this.sendWet(sg, 0.35);
    sting.start(now);
    sting.stop(now + 0.3);
  }

  public playUpgrade(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.45);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  public playLocked(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    if (!this.trackVoice(osc)) return;
    const gain = this.ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(132, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playWaveClear(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.56);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.52);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playGameOver(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [293.66, 261.63, 220.0, 174.61].forEach((freq, i) => {
      const t = now + i * 0.14;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.5);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  public playVictory(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.095;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.sendWet(gain, 0.58);
      osc.start(t);
      osc.stop(t + 0.88);
    });
  }

  private startMelodicMusic(): void {
    this.musicStarted = true;
    this.currentStepMs = 232;
    this.playMusicTick();
    this.musicTimer = window.setInterval(() => this.playMusicTick(), this.currentStepMs);
  }

  private playMusicTick(): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const idx = this.stepIndex % MELODY_SEQUENCE.length;
    this.stepIndex++;

    const note = MELODY_SEQUENCE[idx];
    if (note !== null) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.musicWave >= 7 || this.musicBoss ? 'sawtooth' : 'triangle';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = this.musicBoss ? 1450 : 2400;
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.115, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }

    // Sparkling high counter-melody layer unlocks at 15+ combo!
    if (this.musicCombo >= 15 && note !== null && idx % 4 === 0) {
      const sparkle = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sparkle.type = 'sine';
      sparkle.frequency.setValueAtTime(note * 2, now);
      sg.gain.setValueAtTime(0.0008, now);
      sg.gain.linearRampToValueAtTime(0.048, now + 0.008);
      sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      sparkle.connect(sg);
      sg.connect(this.musicGain);
      sparkle.start(now);
      sparkle.stop(now + 0.3);
    }

    const harm = HARMONY_SEQUENCE[idx];
    if (harm !== null) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(harm, now);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.96);
    }

    const bass = BASS_LINE[idx];
    const urgentBass = this.musicHpRatio < 0.45 || this.musicBoss;
    if (bass !== null || (urgentBass && idx % 4 === 2)) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = urgentBass ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(bass ?? 110, now);
      filter.type = 'lowpass';
      filter.frequency.value = urgentBass ? 420 : 320;
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(urgentBass ? 0.22 : 0.17, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.68);
    }
  }

  private canPlaySfx(): boolean {
    return Boolean(this.ctx && this.sfxGain && this.ctx.state === 'running' && !this.muted && this.volume > 0);
  }

  public destroy(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
