// Start and length in original 22,050 Hz samples, before the browser resamples the bank.
const cues = {
  click: [0, 3969],
  step: [3969, 5292],
  blocked: [9261, 6174],
  hit: [15435, 8820],
  hurt: [24255, 9261],
  blast: [33516, 20727],
  warning: [54243, 11466],
  charge: [65709, 12568],
  slam: [78277, 18302],
  spark: [96579, 8379],
  spikes: [104958, 8379],
  gold: [113337, 10364],
  heal: [123701, 14333],
  room: [138034, 19184],
  clear: [157218, 17199],
  level: [174417, 24916],
  victory: [199333, 40131],
  defeat: [239464, 27783],
  claim: [267247, 15435],
};

export class DungeonAudio {
  constructor(settings) {
    this.settings = settings;
    this.buffers = new Map();
    this.track = 'title';
    this.quiet = false;
    this.current = null;
    this.loading = null;
  }

  unlock() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.context) {
        const context = new Audio();
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.ratio.value = 4;
        compressor.connect(context.destination);
        this.music = context.createGain();
        this.sound = context.createGain();
        this.music.connect(compressor);
        this.sound.connect(compressor);
        this.context = context;
        this.mix();
      }
      if (this.context.state !== 'running') this.context.resume().catch(() => {});
    } catch {
      // Gameplay still works if the browser blocks Web Audio.
    }
  }

  load(name) {
    if (!this.buffers.has(name)) {
      const url = new URL('../assets/audio/' + name + '.wav', import.meta.url);
      const buffer = fetch(url).then(response => {
        if (!response.ok) throw new Error('Missing audio');
        return response.arrayBuffer();
      }).then(bytes => this.context.decodeAudioData(bytes)).catch(() => {
        this.buffers.delete(name);
        return null;
      });
      this.buffers.set(name, buffer);
    }
    return this.buffers.get(name);
  }

  mix(settings = this.settings()) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const music = settings.music && !document.hidden ? settings.musicVolume / 100 : 0;
    const sound = settings.sound && !document.hidden ? settings.soundVolume / 100 : 0;
    this.music.gain.setTargetAtTime(music * (this.quiet ? .18 : .53), now, .045);
    this.sound.gain.setTargetAtTime(sound * .85, now, .008);
  }

  fadeOut(seconds) {
    if (!this.current) return;
    const { source, fade } = this.current;
    const now = this.context.currentTime;
    fade.gain.setTargetAtTime(0, now, seconds / 5);
    source.stop(now + seconds);
    this.current = null;
  }

  async sync(track = this.track, quiet = this.quiet) {
    this.track = track;
    this.quiet = quiet;
    if (!this.context) return;
    this.mix();
    if (!this.settings().music || document.hidden) {
      this.loading = null;
      this.fadeOut(.14);
      return;
    }
    if (this.current?.track === track) {
      this.loading = null;
      return;
    }
    if (this.loading === track) return;
    this.loading = track;
    const buffer = await this.load(track);
    // A menu change or mute can win the race with the download.
    if (this.loading !== track) return;
    this.loading = null;
    this.fadeOut(.65);
    if (!buffer) return;
    const source = this.context.createBufferSource();
    const fade = this.context.createGain();
    source.buffer = buffer;
    source.loop = true;
    fade.gain.value = 0;
    source.connect(fade).connect(this.music);
    source.start();
    fade.gain.setTargetAtTime(1, this.context.currentTime, .16);
    this.current = { track, source, fade };
  }

  async play(name, delay = 0) {
    if (!this.context || !this.settings().sound || document.hidden) return;
    const buffer = await this.load('effects');
    if (!buffer || !this.settings().sound || document.hidden) return;
    const [offset, length] = cues[name];
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    if (name === 'step' || name === 'hit') source.playbackRate.value = .93 + Math.random() * .14;
    source.connect(this.sound);
    source.start(this.context.currentTime + delay, offset / 22050, length / 22050);
  }

  playTurn(events, newWarning) {
    const types = new Set(events.map(event => event.type));
    if (types.has('room')) return this.play('room');
    const swing = events.some(event => event.type === 'attack' && event.entity === 'player');
    const hurt = events.some(event => event.type === 'damage' && event.target === 'player');
    if (types.has('smash')) types.add('slam');
    if (types.has('fireball') || types.has('phase')) types.add('spark');
    const hazard = ['blast', 'slam', 'charge', 'spikes', 'spark'].find(type => types.has(type));
    if (swing) this.play('hit');
    else if (!hazard && !hurt) this.play('step');
    if (hazard) this.play(hazard, swing ? .065 : 0);
    if (hurt) this.play('hurt', .075);
    if (newWarning) this.play('warning', .12);
    // Play one reward cue even when several enemies drop gold together.
    const reward = ['clear', 'heal', 'gold'].find(type => types.has(type));
    if (reward) this.play(reward, .13);
  }
}
