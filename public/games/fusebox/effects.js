// Mechanical foley: a continuous transformer hum and filtered noise transients.
export class Effects {
  constructor(muted) { this.muted = muted; }
  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (this.muted || !Audio) return;
    if (!this.ac) {
      try { this.ac = new Audio(); } catch { return; }
      const ac = this.ac;
      this.master = ac.createGain(); this.master.connect(ac.destination);
      this.volume = ac.createGain(); this.volume.gain.value = 0; this.volume.connect(this.master);
      const hum = ac.createOscillator();
      hum.frequency.value = 60; hum.type = 'triangle'; hum.connect(this.volume); hum.start();
      this.noise = ac.createBuffer(1, Math.ceil(.45 * ac.sampleRate), ac.sampleRate);
      const buffer = this.noise.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1;
    }
    if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
  }
  mute(value) {
    this.muted = value;
    if (!value) this.unlock();
    if (this.master) this.master.gain.value = value ? 0 : 1;
  }
  load(total) {
    if (this.volume) this.volume.gain.setTargetAtTime(Math.min(.095, total * .024), this.ac.currentTime, .04);
  }
  burst(delay, frequency, length, volume) {
    const ac = this.ac;
    if (this.muted || !ac || ac.state === 'closed') return;
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain();
    const at = ac.currentTime + delay;
    src.buffer = this.noise;
    filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = .85;
    gain.gain.setValueAtTime(volume, at); gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(at); src.stop(at + length);
  }
  play(event) {
    const heavy = event === 'blackout', spark = ['burn', 'surge'].includes(event);
    if (spark || heavy) {
      for (let i = 0; i < 9; i++) this.burst(Math.random() * .17, 2200 + Math.random() * 4400, .043, .22);
      if (heavy) this.burst(0, 120, .43, 1.6);
    } else if (event === 'snip') {
      this.burst(0, 5300, .062, .39); this.burst(.024, 2700, .033, .42);
    } else {
      this.burst(0, 430, .11, .8); this.burst(.027, 2100, .056, .26);
    }
    if (event !== 'relay' && navigator.vibrate && navigator.userActivation?.hasBeenActive) {
      try { navigator.vibrate(heavy ? [70, 40, 110] : spark ? 45 : 12); } catch { /* Optional device feedback. */ }
    }
  }
}
