// lib/sounds/synth.ts
export class SoundSynth {
  private audioContext: AudioContext | null = null;
  private muted = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    }
  }

  async init() {
    if (this.audioContext?.state === "suspended") {
      await this.audioContext.resume();
    }
  }

  playPegHit() {
    if (this.muted || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.15;

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, now + 0.3);
    oscillator.stop(now + 0.3);
  }

  playLanding(multiplier: number) {
    if (this.muted || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Higher multiplier = higher pitch celebration
    oscillator.frequency.value = 440 + multiplier * 50;
    gainNode.gain.value = 0.3;

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, now + 0.5);
    oscillator.stop(now + 0.5);

    // Add second harmonic for celebration
    const oscillator2 = this.audioContext.createOscillator();
    const gainNode2 = this.audioContext.createGain();
    oscillator2.connect(gainNode2);
    gainNode2.connect(this.audioContext.destination);
    oscillator2.frequency.value = oscillator.frequency.value * 1.5;
    gainNode2.gain.value = 0.15;
    oscillator2.start();
    gainNode2.gain.exponentialRampToValueAtTime(0.00001, now + 0.5);
    oscillator2.stop(now + 0.5);
  }

  playWin() {
    if (this.muted || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C, E, G

    notes.forEach((freq, i) => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext!.destination);

      oscillator.frequency.value = freq;
      gainNode.gain.value = 0.2;

      oscillator.start(now + i * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, now + i * 0.1 + 0.5);
      oscillator.stop(now + i * 0.1 + 0.5);
    });
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }
}

export const soundSynth = new SoundSynth();
