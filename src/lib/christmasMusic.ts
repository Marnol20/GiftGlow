"use client";

/**
 * GiftGlow Original 100% Instrumental Christmas Music Engine
 * Features warm piano/celesta melody, gentle orchestral string pads,
 * soft festive bells, and subtle sleigh-bell shimmer.
 * Zero vocals, zero external audio files, singleton across navigation.
 */

// Frequencies (Hz) in F Major / C Major warm holiday palette
const NOTE = {
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
} as const;

// 8-bar cozy holiday chord progression (F -> Dm7 -> Bbmaj7 -> C7 -> F -> Am7 -> Gm7 -> C9)
const CHORDS: number[][] = [
  [NOTE.F3, NOTE.A3, NOTE.C4],
  [NOTE.D4 / 2, NOTE.F3, NOTE.A3, NOTE.C4],
  [NOTE.Bb3 / 2, NOTE.D4, NOTE.F4, NOTE.A4],
  [NOTE.C4 / 2, NOTE.E4, NOTE.G4, NOTE.Bb4],
  [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4],
  [NOTE.A3, NOTE.C4, NOTE.E4],
  [NOTE.G3, NOTE.Bb3, NOTE.D4, NOTE.F4],
  [NOTE.C4 / 2, NOTE.G3, NOTE.Bb3, NOTE.E4],
];

// Gentle music-box / piano melody (32 beats = 8 bars of 4/4)
const MELODY: (number | null)[] = [
  NOTE.C5, NOTE.F5, NOTE.E5, NOTE.C5,
  NOTE.D5, NOTE.A4, NOTE.C5, null,
  NOTE.Bb4, NOTE.D5, NOTE.F5, NOTE.D5,
  NOTE.C5, NOTE.G4, NOTE.A4, NOTE.Bb4,
  NOTE.C5, NOTE.A5, NOTE.G5, NOTE.F5,
  NOTE.E5, NOTE.C5, NOTE.A4, null,
  NOTE.D5, NOTE.F5, NOTE.E5, NOTE.D5,
  NOTE.C5, NOTE.G4, NOTE.A4, null,
];

class ChristmasMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playPianoNote(freq: number, startTime: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.22, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  private playStringPad(freqs: number[], startTime: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    freqs.forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.055, startTime + 0.6);
      gain.gain.linearRampToValueAtTime(0.04, startTime + duration - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  }

  private playFestiveBell(freq: number, startTime: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.07, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.4);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + 1.45);
  }

  private scheduleBeat() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime + 0.03;
    const beatDur = 0.62; // ~96 BPM cozy holiday waltz/ballad feel
    const barIndex = Math.floor(this.step / 4) % CHORDS.length;
    const beatInBar = this.step % 4;

    // Gentle orchestral string pad on beat 1 of each bar
    if (beatInBar === 0) {
      this.playStringPad(CHORDS[barIndex], now, beatDur * 4);
    }

    // Warm piano melody
    const melodyNote = MELODY[this.step % MELODY.length];
    if (melodyNote) {
      this.playPianoNote(melodyNote, now, beatDur * 1.85);
      // Soft Christmas bell shimmer on phrase accents
      if (beatInBar === 0 || beatInBar === 2) {
        this.playFestiveBell(melodyNote, now + 0.02);
      }
    }

    this.step = (this.step + 1) % MELODY.length;
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (this.playing) return true;

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(this.masterGain.gain.value, 0.0001),
      now
    );
    // Smooth 1.2s fade-in
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 1.2);

    this.scheduleBeat();
    this.timerId = window.setInterval(() => this.scheduleBeat(), 620);
    return true;
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      // Smooth 0.5s fade-out
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.max(0.02, Math.min(1, nextVol));
    if (this.ctx && this.masterGain && this.playing) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.12);
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

// Singleton instance shared across all client-side page navigations
export const christmasMusic = new ChristmasMusicEngine();
