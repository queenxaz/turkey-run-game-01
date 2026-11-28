// Gobble Dash — every sound is synthesised with WebAudio: no audio files,
// no network, nothing to load. A tiny plucky tune loops under the run; short
// effects mark jumps, corn, hits, hiding and the two endings.
export class SoundEngine {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    // A cheerful plucky line in C major, one note per beat, looped.
    this.melody = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 587, 659, 523, 0];
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type = 'sine', volume = 0.16, when = 0, slideTo = null) {
    if (this.muted || !this.context) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, volume = 0.2, when = 0) {
    if (this.muted || !this.context) return;
    const t0 = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(gain).connect(this.context.destination);
    source.start(t0);
  }

  jump() { this.tone(320, 0.16, 'square', 0.1, 0, 640); }
  land() { this.noise(0.08, 0.1); }
  slide() { this.noise(0.18, 0.08); }
  corn() { this.tone(880, 0.09, 'sine', 0.14); this.tone(1318, 0.12, 'sine', 0.12, 0.07); }
  wishbone() { [660, 880, 1108, 1320].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.14, i * 0.07)); }
  pie() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.13, i * 0.08)); }
  gobble() {
    // Two quick descending gobbles, the turkey's own voice.
    this.tone(420, 0.09, 'square', 0.12, 0, 240);
    this.tone(380, 0.09, 'square', 0.12, 0.11, 210);
    this.tone(340, 0.14, 'square', 0.12, 0.22, 180);
  }
  hide() { this.noise(0.25, 0.12); this.tone(300, 0.2, 'sine', 0.08, 0, 180); }
  hit() {
    this.noise(0.22, 0.25);
    this.tone(180, 0.3, 'sawtooth', 0.16, 0, 60);
  }
  spotted() { this.tone(220, 0.12, 'square', 0.12); this.tone(233, 0.12, 'square', 0.12, 0.12); }
  caught() {
    // A short sad trombone: three descending notes.
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.34, 'sawtooth', 0.13, i * 0.3));
  }
  escaped() {
    // A little victory fanfare.
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.15, i * 0.13));
  }
  click() { this.tone(700, 0.05, 'square', 0.08); }

  startMusic() {
    this.ensure();
    if (this.musicTimer !== null || !this.context) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      const note = this.melody[this.musicStep % this.melody.length];
      this.musicStep += 1;
      if (note > 0) this.tone(note, 0.22, 'triangle', 0.05);
      if (this.musicStep % 4 === 1) this.tone(131, 0.4, 'sine', 0.045);
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
