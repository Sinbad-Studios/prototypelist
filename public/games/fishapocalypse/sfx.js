// Build each cue once, then play a single buffer per event, even for layered sounds.
window.FishSfx = (audio, output) => {
  "use strict";
  const rate = 24000;
  const tau = 2 * Math.PI;
  const mix = new Float32Array(2 * rate);
  let length = 0;
  // Keep noise and pitch variation independent of the game's encounter rolls.
  let seed = 1337;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function layer(start, duration, level, attack, decay, sample) {
    const offset = Math.round(start * rate);
    const size = Math.round(duration * rate);
    length = Math.max(length, offset + size);
    const rise = 1 / (attack * rate);
    const fade = 1 / Math.min(size / 3, .012 * rate);
    const fall = Math.exp(-decay / size);
    for (let i = 0; i < size; i++) {
      const envelope = Math.min(1, i * rise, (size - i - 1) * fade);
      mix[offset + i] += level * envelope * sample(i / size);
      level *= fall;
    }
  }

  function tone(start, duration, from, to, level, attack = .002, decay = 5) {
    let phase = 0;
    layer(start, duration, level, attack, decay, t => {
      const glide = (1 - t) * (1 - t);
      phase += tau / rate * (to + (from - to) * glide * glide);
      return Math.sin(phase);
    });
  }

  // Band-limited noise for wind, foam, impacts and short mechanical clicks.
  function noise(start, duration, low, high, level, attack = .001, decay = 5) {
    const a = 1 - Math.exp(-tau * high / rate);
    const b = 1 - Math.exp(-tau * low / rate);
    let top = 0;
    let bottom = 0;
    layer(start, duration, level, attack, decay, () => {
      top += a * (2 * random() - 1 - top);
      bottom += b * (top - bottom);
      return top - bottom;
    });
  }

  function bubble(start, pitch, level) {
    tone(start, .085, pitch, pitch * 1.94, level);
    tone(start, .028, pitch * 1.9, pitch * 3.2, level * .23);
  }

  function foam(start, count, level) {
    for (let i = 0; i < count; i++) {
      bubble(start + (i + random()) * .018, 260 + random() * 1100, level * (.3 + random() * .7));
    }
  }

  // A struck mallet with a short, slightly inharmonic glint above the note.
  function bell(start, hz, level, duration = .36) {
    tone(start, duration, hz, hz, level);
    tone(start, duration * .52, hz * 2.01, hz * 2, level * .34);
    tone(start, duration * .26, hz * 4.17, hz * 4.17, level * .18);
  }

  function click(start, pitch, level) {
    noise(start, .035, 1200, 8900, level);
    tone(start, .04, pitch, pitch * .64, level * .38, .0006);
  }

  // Each cue returns its peak level. Pitched rewards share the score's D major key.
  const cues = {
    tap() {
      click(0, 760, .3);
      bubble(.005, 310, .44);
      return .19;
    },
    cast() {
      click(0, 1200, .6);
      noise(.015, .32, 400, 4700, 1.2, .09, 2.3);
      tone(.04, .23, 1280, 480, .11, .045, 2.1);
      noise(.245, .32, 110, 3200, 1.1, .014);
      bubble(.25, 148, .58);
      foam(.27, 10, .17);
      return .39;
    },
    catch() {
      bubble(0, 190, .52);
      bubble(.055, 385, .33);
      bell(.089, 880, .21, .23);
      return .36;
    },
    hazard() {
      noise(0, .29, 130, 2900, 1.3);
      tone(0, .34, 286, 60, .7);
      tone(.032, .33, 328, 96, .28);
      click(.06, 740, .49);
      noise(.08, .31, 340, 1300, .67);
      return .48;
    },
    reel() {
      noise(0, .71, 470, 3400, .54, .07, 1.6);
      tone(0, .66, 171, 405, .15, .09, 1.9);
      for (let i = 0; i < 13; i++) {
        click(i * (.066 - .0017 * i), 890 + 70 * i, .49 - .019 * i);
      }
      return .34;
    },
    splash() {
      tone(0, .23, 220, 59, .57);
      noise(0, .39, 85, 1560, 2.3, .009);
      noise(.018, .72, 650, 6200, 1.1, .048, 3.8);
      noise(.18, .65, 350, 2800, .6, .14, 3);
      foam(.018, 27, .19);
      return .49;
    },
    pistol() {
      click(0, 1560, 1.05);
      noise(0, .105, 340, 6700, 1.2);
      tone(.001, .15, 475, 90, .82, .001);
      noise(.018, .2, 150, 2100, .77);
      click(.081, 2140, .21);
      return .52;
    },
    shotgun() {
      noise(0, .15, 330, 7900, 1.38);
      tone(0, .32, 241, 59, .89, .001);
      noise(.009, .38, 100, 1850, 2.1);
      noise(.045, .43, 220, 3500, .78);
      click(.143, 910, .42);
      click(.184, 590, .33);
      return .62;
    },
    laser() {
      tone(0, .118, 1420, 176, .55);
      tone(.002, .105, 2280, 290, .18);
      tone(.041, .097, 1120, 154, .15);
      noise(0, .07, 1100, 6200, .21);
      return .23;
    },
    reload() {
      noise(0, .14, 950, 6800, .55, .052, 2);
      click(.068, 1340, .6);
      click(.152, 890, .84);
      tone(.153, .135, 323, 152, .41);
      bell(.185, 1174.66, .15, .18);
      return .37;
    },
    hit() {
      noise(.018, .084, 350, 4900, .73);
      tone(.02, .112, 368, 125, .51);
      bubble(.05, 561, .2);
      return .32;
    },
    armor() {
      noise(.008, .157, 660, 8100, .97);
      tone(.012, .21, 560, 325, .46);
      for (let i = 0; i < 7; i++) {
        bell(.016 + i * .021, 1060 + random() * 1350, .22 - .024 * i, .17);
      }
      return .43;
    },
    coins() {
      bell(.026, 880, .59, .19);
      bell(.092, 1174.66, .52, .27);
      return .27;
    },
    item() {
      noise(0, .33, 820, 4200, .43, .085, 3.5);
      [440, 587.33, 739.99, 1108.73].forEach((hz, i) => bell(i * .053, hz, .4, .38));
      return .34;
    },
    full() {
      bell(0, 587.33, .52);
      bell(.117, 880, .52);
      bell(.117, 1174.66, .22);
      return .36;
    },
    boss() {
      noise(0, 1.45, 80, 950, 1.85, .17, 2.2);
      tone(0, 1.36, 61.74, 123.47, .56, .12, 2.8);
      tone(.02, 1.31, 92.5, 185, .33, .185, 2.8);
      tone(.36, 1.04, 371, 246.94, .21, .18, 2.7);
      foam(.03, 18, .12);
      return .48;
    },
    results() {
      [369.99, 440, 587.33].forEach((hz, i) => bell(i * .105, hz, .47, .58));
      bell(.216, 293.66, .32, .72);
      return .35;
    },
    victory() {
      noise(0, .48, 350, 5800, .69, .062);
      [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((hz, i) =>
        bell(i * .069, hz, .46 - i * .032, .68));
      bell(.424, 587.33, .49, .91);
      bell(.428, 293.66, .28, 1.08);
      return .47;
    },
  };

  function bake(cue) {
    mix.fill(0, 0, length);
    length = 0;
    const volume = cue();
    const buffer = audio.createBuffer(1, length, rate);
    const samples = buffer.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < length; i++) {
      samples[i] = Math.tanh(mix[i] * 1.5);
      peak = Math.max(peak, Math.abs(samples[i]));
    }
    for (let i = 0; i < length; i++) samples[i] *= volume / peak;
    return buffer;
  }

  const bank = new Map();
  const pitched = new Set(["coins", "full", "item", "boss", "results", "victory"]);
  return name => {
    if (!Object.hasOwn(cues, name)) return;
    if (!bank.has(name)) bank.set(name, { buffer: bake(cues[name]), next: 0 });
    const cue = bank.get(name);
    const now = audio.currentTime;
    if (now < cue.next) return;
    // Collapse same-frame impacts and allow at most three overlapping copies per cue.
    cue.next = now + Math.max(.04, cue.buffer.duration / 2.8);
    const source = audio.createBufferSource();
    source.buffer = cue.buffer;
    if (!pitched.has(name)) source.playbackRate.value = .95 + random() * .1;
    source.connect(output);
    source.start();
  };
};
