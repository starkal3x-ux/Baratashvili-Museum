const SALON_NOTES = [
  185.0, 220.0, 277.18, 329.63, 415.3, 329.63, 277.18, 220.0,
  164.81, 246.94, 329.63, 369.99, 440.0, 369.99, 329.63, 246.94,
  146.83, 220.0, 277.18, 329.63, 415.3, 329.63, 277.18, 220.0,
  138.59, 207.65, 277.18, 311.13, 369.99, 311.13, 277.18, 207.65,
];

export class SalonAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playSoftPianoNote(freq: number): void {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const harmGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);
    harmGain.gain.setValueAtTime(0.075, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.042, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.7);
    harmonic.stop(now + 2.7);
  }

  public toggle(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this.playSoftPianoNote(SALON_NOTES[this.step % SALON_NOTES.length]);
      this.step += 1;
      this.timer = window.setInterval(() => {
        this.playSoftPianoNote(SALON_NOTES[this.step % SALON_NOTES.length]);
        this.step += 1;
      }, 680);
    } else if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }

    return this.isPlaying;
  }

  public playDoorLatch(): void {
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.14);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public dispose(): void {
    this.isPlaying = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
