import type { SettingsState } from '@/types/game';

/**
 * Procedural Web Audio synthesizer generating observatory ambience, electrical
 * motor hum, brass UI clicks, warning chimes, victory fanfare, and shatter SFX.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private settings: SettingsState;
  private unlocked = false;

  constructor(settings: SettingsState) {
    this.settings = settings;
  }

  public unlock(): void {
    if (this.unlocked || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);

    // Subtle deep observatory drone
    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.connect(this.masterGain);

    const drone = this.ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 55;
    drone.connect(this.ambienceGain);
    drone.start();

    // Dynamic motor hum
    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0;
    this.humGain.connect(this.masterGain);

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = 'triangle';
    this.humOsc.frequency.value = 110;
    this.humOsc.connect(this.humGain);
    this.humOsc.start();

    this.unlocked = true;
    this.applySettings(this.settings);
  }

  public applySettings(settings: SettingsState): void {
    this.settings = settings;
    if (!this.ctx || !this.masterGain || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const master = settings.muted ? 0 : settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.04);
    this.ambienceGain.gain.setTargetAtTime(settings.ambienceVolume * 0.06, now, 0.08);
  }

  public setMotorHum(active: boolean, loadRatio: number, overloaded: boolean): void {
    if (!this.ctx || !this.humGain || !this.humOsc) return;
    const now = this.ctx.currentTime;
    if (!active || this.settings.muted) {
      this.humGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }
    const baseFreq = overloaded ? 165 : 95 + loadRatio * 75;
    this.humOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.humGain.gain.setTargetAtTime(this.settings.sfxVolume * (overloaded ? 0.08 : 0.03), now, 0.06);
  }

  public playClick(): void {
    this.playTone(540, 0.06, 'triangle', 0.09, 320);
  }

  public playStageLock(): void {
    this.playTone(440, 0.14, 'sine', 0.12);
    setTimeout(() => this.playTone(660, 0.18, 'sine', 0.12), 90);
  }

  public playWarning(): void {
    this.playTone(220, 0.12, 'sawtooth', 0.07, 175);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.28, 'triangle', 0.14), idx * 110);
    });
  }

  public playGameOver(): void {
    this.playTone(220, 0.28, 'sawtooth', 0.12, 95);
    setTimeout(() => this.playTone(145, 0.42, 'sawtooth', 0.11, 65), 140);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
  ): void {
    if (!this.ctx || !this.masterGain || this.settings.muted) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}
