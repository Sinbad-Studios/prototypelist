const melody = [48, 55, 60, 55, 51, 55, 62, 55, 46, 53, 58, 53, 48, 55, 63, 55];
const notes = {
  step: [46], hit: [62, 48], hurt: [41, 33], blast: [43, 31, 24],
  level: [67, 72, 76, 79], room: [52, 60, 64], victory: [60, 64, 67, 72, 76],
  defeat: [55, 51, 48], claim: [71, 76, 83],
};

export class DungeonAudio {
  constructor(settings) {
    this.settings = settings;
    this.context = null;
    this.beat = 0;
    this.timer = null;
  }

  unlock() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      this.context ??= new Audio();
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      if (!this.timer) this.timer = setInterval(() => this.music(), 440);
    } catch {
      // Audio is optional on browsers that block playback.
    }
  }

  music() {
    if (document.hidden || !this.settings().music) return;
    const note = melody[this.beat % melody.length];
    this.tone(note, 0, 0.32, 0.025, 'sine');
    if (this.beat % 4 === 0) this.tone(note - 12, 0, 0.65, 0.022, 'triangle');
    this.beat++;
  }

  play(name) {
    if (document.hidden || !this.settings().sound) return;
    const sequence = notes[name] ?? [];
    sequence.forEach((note, index) => this.tone(note, index * 0.065, name === 'step' ? 0.05 : 0.13, name === 'step' ? 0.038 : 0.095, 'triangle'));
  }

  tone(note, delay, length, volume, type) {
    const context = this.context;
    if (!context || context.state !== 'running') return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0.001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + 0.013);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }
}
