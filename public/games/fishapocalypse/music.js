// The score is scheduled on the audio clock, independent of the canvas frame rate.
window.FishMusic = (audio, output) => {
  "use strict";

  // Each string is one bar of eighth notes. Digits step up the D major scale,
  // with 0 = B below the tonic, and 8 and 9 = the high D and E.
  const scale = [59, 62, 64, 66, 67, 69, 71, 73, 74, 76];
  // Bass and three upper voices.
  const chords = {
    D: [38, 57, 62, 66], G: [43, 59, 62, 66], A: [45, 57, 61, 64],
    b: [35, 57, 62, 66], e: [40, 55, 59, 62], f: [42, 57, 61, 64],
  };
  const scores = {
    harbor: {
      bpm: 104, part: "marimba", chords: "DGADeAGADGfbGeAD",
      tune: ["3..5.63.", "4.3.1..0", "2..3.52.", "1.....35", "6..4.32.", "5..2.32.", "1.0...12", "3.2.....",
        "3..5.68.", "6.4.3..4", "5..7.53.", "6.....35", "4..6.43.", "2..4.62.", "5.3.2...", "1......."],
    },
    coast: {
      bpm: 92, part: "harp", chords: "DGbAeGADDGbfGeAD",
      tune: ["..3.5..3", "6....4.3", ".13..5.6", "5.......", "..2.4..6", "8.6..4..", "5..2..32", "1.......",
        "..8.5..3", "6....4.3", ".13..5.6", "7.....5.", "6..4.1..", "2...4.6.", "5..3..2.", "1......."],
    },
    frost: {
      bpm: 80, part: "glass", chords: "GDbeGDAAGfbDeGAD",
      tune: ["6...8...", "..5....3", "1..3..5.", "4.......", "6...8...", "..9..8..", "7.....5.", "2.......",
        "4..6..8.", "7.....5.", "6...3..1", "..3.....", "2..4..6.", "8.....4.", "5...2...", "1......."],
    },
    glow: {
      bpm: 96, part: "keys", chords: "bGefeGbAbGDAebGA",
      tune: ["0..3..5.", ".64..3..", "2..0..2.", "3.......", "4..6..8.", "..6..4..", "3..1..0.", "2.......",
        "6..8..5.", ".64..3..", "1..3..5.", "7.....5.", "4..6..2.", "..3..1..", "0..1..4.", "2......."],
    },
    chase: {
      bpm: 134, part: "marimba", chords: "DbGADeGADbGAeGAD",
      tune: ["3.55.3.1", "0..13.5.", "6.48.6.4", "5..2..12", "3.55.6.5", "4..2.04.", "6.48.6.4", "5...2.12",
        "3.55.8.5", "6..5.31.", "4.66.8.6", "7..5..35", "4.22.4.6", "8..6.43.", "5.32..02", "1.....12"],
    },
    boss: {
      bpm: 146, part: "keys", chords: "bbGfbeGAbbGAeGfb",
      tune: ["0.03.0.1", "3..5..3.", "4.46.4.3", "2..3.52.", "0.03.0.1", "2..4..6.", "8.64.3.4", "5...7.5.",
        "6.63.6.5", "8..6..3.", "4.46.4.3", "5..7.52.", "2.24.2.4", "6..8..6.", "5.32.3.5", "0......."],
    },
  };

  // Make a small bank of reusable sampled instruments. Shorter, brighter
  // partials give the mallets their attack and leave space for sound effects.
  const bank = {};
  const rate = 24000;
  const tau = 2 * Math.PI;
  function sample(name, root, duration, attack, wave) {
    const buffer = audio.createBuffer(1, rate * duration, rate);
    const data = buffer.getChannelData(0);
    const angular = tau * 440 * 2 ** ((root - 69) / 12);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      data[i] = wave(angular * t, t) * Math.min(1, t / attack, (duration - t) / .022);
    }
    bank[name] = { root, buffer };
  }
  const { sin, exp } = Math;
  sample("marimba", 69, 1, .003, (x, t) =>
    sin(x) * exp(-5 * t) + .32 * sin(4.01 * x) * exp(-24 * t) + .12 * sin(9.81 * x) * exp(-53 * t));
  sample("glass", 69, 2.4, .009, (x, t) =>
    (.64 * sin(x) + .32 * sin(1.004 * x)) * exp(-1.8 * t) + .21 * sin(3.009 * x) * exp(-4 * t)
    + .11 * sin(5.41 * x) * exp(-9 * t));
  sample("harp", 64, 1.6, .004, (x, t) =>
    (sin(x) + .26 * sin(2.002 * x) * exp(-3 * t) + .22 * sin(3 * x) * exp(-6 * t)
    + .15 * sin(5.01 * x) * exp(-14 * t)) * exp(-3.2 * t));
  sample("keys", 64, 2, .006, (x, t) =>
    sin(x + .93 * exp(-6 * t) * sin(2.002 * x)) * exp(-2.6 * t) + .12 * sin(2 * x) * exp(-5 * t));
  sample("pad", 60, 4, .38, (x, t) =>
    (.48 * sin(x) + .29 * sin(.995 * x) + .23 * sin(1.004 * x) + .14 * sin(2 * x)) * exp(-.35 * t));
  sample("bass", 40, 1.4, .009, (x, t) =>
    (sin(x) + .44 * sin(2 * x) + .23 * sin(3 * x) * exp(-5 * t)) * exp(-2.8 * t));
  sample("kick", 0, .42, .001, (_, t) => sin(tau * 62 * t + 18 * (1 - exp(-42 * t))) * exp(-13 * t));
  sample("tom", 50, .57, .002, (x, t) =>
    (sin(x + 2.8 * (1 - exp(-64 * t))) + .4 * sin(1.52 * x)) * exp(-9 * t));
  // Keep percussion noise independent of the encounter RNG.
  let seed = 113;
  const noise = () => (seed = seed * 16807 % 2147483647) / 1073741824 - 1;
  let last = 0;
  sample("shaker", 0, .135, .009, (_, t) => {
    const n = noise();
    const high = n - last;
    last = n;
    return high * exp(-34 * t);
  });
  sample("rim", 0, .19, .001, (_, t) =>
    (sin(tau * 478 * t) + .53 * sin(tau * 811 * t)) * exp(-55 * t) + noise() * exp(-23 * t) * .42);

  // A stereo pair of soft early reflections gives the melody some distance.
  const lead = audio.createGain();
  lead.connect(output);
  for (const side of [-1, 1]) {
    const echo = audio.createDelay();
    echo.delayTime.value = side < 0 ? .16 : .31;
    const send = audio.createGain();
    send.gain.value = side < 0 ? .15 : .09;
    const pan = audio.createStereoPanner();
    pan.pan.value = side * .77;
    lead.connect(echo).connect(send).connect(pan).connect(output);
  }

  function note(part, pitch, at, length, level, bus = output) {
    const { buffer, root } = bank[part];
    const voice = audio.createBufferSource();
    voice.buffer = buffer;
    voice.playbackRate.value = 2 ** ((pitch - root) / 12);
    const envelope = audio.createGain();
    envelope.gain.setValueAtTime(level, at);
    envelope.gain.setValueAtTime(level, at + length * .75);
    envelope.gain.linearRampToValueAtTime(0, at + length);
    voice.connect(envelope).connect(bus);
    voice.start(at);
    voice.stop(at + length);
  }

  function arrange(track, step, time) {
    const { bpm, chords: changes, tune, part } = scores[track];
    const eighth = 30 / bpm;
    const bar = Math.floor(step / 8) % changes.length;
    const beat = step % 8;
    const chord = chords[changes[bar]];
    const action = track === "boss" || track === "chase";
    const light = track === "frost" || track === "glow";
    const swing = light || action ? 0 : .11;
    const at = time + (beat % 2) * swing * eighth;
    const degree = tune[bar][beat];
    if (degree !== ".") note(part, scale[degree], at, eighth * (light ? 5 : 3), beat % 2 ? .112 : .14, lead);
    if (!beat) {
      for (const pitch of chord.slice(1)) note("pad", pitch, at, 8.6 * eighth, light ? .052 : .033);
    }
    if (beat === 0 || beat === 4 || (action && (beat === 3 || beat === 6))) {
      const fifth = beat === 4 && bar % 4 !== 3;
      note("bass", chord[0] + (fifth ? 7 : 0), at, (action ? 1.6 : 3) * eighth, fifth ? .122 : .155);
    }
    if (light) {
      if (beat % 2) note("harp", chord[[1, 2, 3, 2][(beat - 1) / 2]], at, 3 * eighth, .055, lead);
    } else if (beat === 2 || beat === 6 || (action && beat === 5)) {
      for (let i = 1; i <= 3; i++) note("harp", chord[i], at + i * .009, .86 * eighth, .062);
    }
    if (beat === 0 || (beat === 4 && !light) || (action && beat === 3)) note("kick", 0, at, .4, action ? .22 : .125);
    if (track === "boss") {
      if (beat === 0 || beat === 3 || beat === 6) {
        note("tom", beat === 3 ? 54 : 47, at, .51, .16);
        note("keys", chord[0] + 12, at, .31, .083);
      }
      if (bar % 4 === 3 && beat === 7) {
        note("tom", 54, at, .21, .11);
        note("tom", 50, at + eighth / 2, .24, .13);
      }
    }
    if ((beat === 2 && !light) || (beat === 6 && track !== "frost")) note("rim", 0, at, .18, action ? .079 : .044);
    if (action || (beat % 2 && (!light || bar % 4 > 1))) note("shaker", 0, at, .135, beat % 2 ? .039 : .014);
  }

  let track = null;
  let timer = 0;
  let step = 0;
  let next = 0;
  function schedule() {
    if (audio.state !== "running") return;
    const now = audio.currentTime;
    // A throttled tab must never replay a backlog of beats.
    if (next < now) next = now + .015;
    while (next < now + .16) {
      arrange(track, step++, next);
      next += 30 / scores[track].bpm;
    }
  }
  return (name) => {
    if (track === name) return;
    track = name;
    if (!track) {
      window.clearInterval(timer);
      timer = 0;
      return;
    }
    if (!timer) timer = window.setInterval(schedule, 60);
    step = 0;
    next = audio.currentTime + .045;
    schedule();
  };
};
