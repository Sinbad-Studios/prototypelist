// v5 pose solver. Every frame each fighter is rebuilt from its class stance
// plus layered motion: breathing and knee bounce, crouch, dash, swing keys,
// backflip, bow draw, recoil kicks, hit recoil, brace, Last Stand and KO.
// Legs use two-bone IK so planted feet stay on the floor; cloth and hair
// chains run on damped springs fed by the body's own motion.
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
const decay = (t, len) => t < 0 ? 0 : Math.exp(-t / len);
const L1 = Math.hypot(.015, .47), L2 = Math.hypot(.015, .46), OFF1 = Math.atan2(.015, .47), OFF2 = Math.atan2(.015, .46);

// Keyframed limb channels: keys [[t, {bone: [x, y, z]}], ...] sampled with
// smoothstep between neighbours, then added on top of the stance.
function sample(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = ease((t - t0) / (t1 - t0 || 1)), out = {};
  for (const name of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = a[name] || [0, 0, 0], q = b[name] || [0, 0, 0];
    out[name] = [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)];
  }
  return out;
}
function add(pose, extra, w = 1) {
  if (!extra || !w) return;
  for (const [name, r] of Object.entries(extra)) {
    const p = pose[name] ||= [0, 0, 0];
    p[0] += r[0] * w; p[1] += r[1] * w; p[2] += r[2] * w;
  }
}

// Planar two-bone IK in the root's x/y plane: hip H to ankle target F.
function legIK(bones, side, hip, hipsTilt, fx, fy) {
  let dx = fx - hip.x, dy = hip.y - fy, d = Math.hypot(dx, dy);
  d = clamp(d, .12, L1 + L2 - .002);
  const alpha = Math.atan2(dx, dy);
  const beta = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const kappa = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const thigh = alpha + beta - hipsTilt - OFF1, shin = -(Math.PI - kappa) + OFF1 + OFF2;
  bones['thigh' + side].rotation.set(0, 0, thigh);
  bones['shin' + side].rotation.set(0, 0, shin);
  bones['foot' + side].rotation.set(0, 0, -(hipsTilt + thigh + shin));
}

// Damped angular spring per chain bone (x and z), driven toward a target.
function spring(state, key, target, dt, stiff = 60, damp = 9) {
  const s = state[key] ||= { a: target, v: 0 };
  s.v += ((target - s.a) * stiff - s.v * damp) * dt;
  s.a += s.v * dt;
  return s.a;
}

// Class styles. Angles are [x, y, z]: +z swings a limb forward (elbows
// bend +z, knees −z), −x lifts the right arm outward. Swing keys and the
// other layers are offsets added to the stance.
const STYLES = {
  blade: {
    stance: { spine: [0, -.1, -.05], chest: [0, -.12, 0], neck: [0, .05, 0], head: [0, .12, .03],
      armR: [-.15, 0, .35], foreR: [0, 0, .65], handR: [0, 0, -.2], armL: [.18, 0, .25], foreL: [0, 0, .7], handL: [0, 0, .1] },
    swing: [[0, {}], [.32, { armR: [-.25, 0, 1.75], foreR: [0, 0, .1], handR: [0, 0, -.05], spine: [0, .25, .1], chest: [0, .3, 0], armL: [0, 0, -.3] }],
      [.5, { armR: [.1, 0, -.05], foreR: [0, 0, -.45], handR: [0, 0, -.35], spine: [0, -.35, -.28], chest: [0, -.25, 0], armL: [0, 0, -.4] }],
      [1, { armR: [.15, 0, -.65], foreR: [0, 0, -.35], handR: [0, 0, -.6], spine: [0, -.4, -.18], chest: [0, -.15, 0], armL: [0, 0, -.3] }]],
    run: { armR: [0, 0, -.8], foreR: [0, 0, .2], armL: [0, 0, .3], spine: [0, 0, -.3], head: [0, 0, .15] },
    brace: { armR: [0, 0, .5], foreR: [0, 0, .4], handR: [0, 0, .5], armL: [0, 0, .3] },
  },
  heavy: {
    stance: { spine: [0, -.05, -.03], chest: [0, -.08, 0], head: [0, .1, .02],
      armL: [.12, 0, .5], foreL: [0, 0, -.22], armR: [-.25, 0, .8], foreR: [0, 0, 1.75], handR: [0, 0, -.25] },
    swing: [[0, {}], [.32, { armR: [-.1, 0, 1.6], foreR: [0, 0, -.9], handR: [0, 0, .2], spine: [0, .1, .15], chest: [0, .15, 0] }],
      [.5, { armR: [.15, 0, -.15], foreR: [0, 0, -1.45], handR: [0, 0, -.5], spine: [0, -.2, -.35], chest: [0, -.15, 0] }],
      [1, { armR: [.2, 0, -.45], foreR: [0, 0, -1.5], handR: [0, 0, -.6], spine: [0, -.25, -.3] }]],
    run: { armR: [0, 0, -.2], armL: [0, 0, .25], spine: [0, 0, -.25] },
    brace: { armL: [0, 0, .55], foreL: [0, 0, -.35], spine: [0, 0, -.12], armR: [0, 0, -.2] },
  },
  spear: {
    stance: { spine: [0, -.15, -.05], chest: [0, -.15, 0], head: [0, .15, .03],
      armR: [-.1, 0, .15], foreR: [0, 0, .5], handR: [0, 0, -.55], armL: [.2, 0, .6], foreL: [0, 0, .45] },
    swing: [[0, {}], [.3, { armR: [0, 0, -.45], foreR: [0, 0, .7], handR: [0, 0, -.4], spine: [0, .3, .05], chest: [0, .2, 0] }],
      [.5, { armR: [0, 0, 1.05], foreR: [0, 0, -.45], handR: [0, 0, -.6], spine: [0, -.35, -.25], chest: [0, -.2, 0], armL: [0, 0, .5] }],
      [1, { armR: [0, 0, .8], foreR: [0, 0, -.3], handR: [0, 0, -.6], spine: [0, -.25, -.2], armL: [0, 0, .3] }]],
    run: { armR: [0, 0, -.3], spine: [0, 0, -.35], head: [0, 0, .15] },
    brace: { armR: [0, 0, .3], foreR: [0, 0, .5], handR: [0, 0, .4], armL: [0, 0, .3] },
  },
  daggers: {
    low: .06,
    stance: { spine: [0, -.1, -.18], chest: [0, -.1, 0], head: [0, .12, .12],
      armR: [-.3, 0, .3], foreR: [0, 0, .9], handR: [0, 0, -1.1], armL: [.3, 0, .45], foreL: [0, 0, .95], handL: [0, 0, -1.3] },
    swing: [[0, {}], [.3, { armR: [-.55, 0, 1.2], foreR: [0, 0, .2], armL: [.55, 0, 1], foreL: [0, 0, .2], spine: [0, .2, .05] }],
      [.5, { armR: [.35, 0, .1], foreR: [0, 0, -.5], handR: [0, 0, .2], armL: [-.35, 0, 0], foreL: [0, 0, -.5], spine: [0, -.3, -.25] }],
      [1, { armR: [.2, 0, -.5], armL: [-.2, 0, -.4], spine: [0, -.2, -.15] }]],
    run: { armR: [-.3, 0, -1], foreR: [0, 0, -.3], armL: [.3, 0, -1], foreL: [0, 0, -.3], spine: [0, 0, -.55], head: [0, 0, .3] },
    brace: { armR: [0, 0, .5], foreR: [0, 0, .6], armL: [0, 0, .4], foreL: [0, 0, .7] },
  },
  bow: {
    stance: { spine: [0, -.05, -.03], chest: [0, -.1, 0], head: [0, .1, .02],
      armL: [.1, 0, .35], foreL: [0, 0, .9], handL: [0, 0, .25], armR: [-.12, 0, .15], foreR: [0, 0, .35] },
    aim: { armL: [-.05, 0, 1.2], foreL: [0, 0, -.85], handL: [0, 0, -.25], armR: [-.42, 0, 1.3], foreR: [0, 0, 2.0], handR: [0, 0, -.3],
      chest: [0, .35, 0], head: [0, -.25, 0] },
    kick: { armR: [-.25, 0, -.15], foreR: [0, 0, -.5], armL: [0, 0, -.08] },
    brace: { armL: [0, 0, .5], foreL: [0, 0, .3] },
  },
  pistols: {
    stance: { spine: [0, -.1, -.03], chest: [0, -.15, 0], head: [0, .12, .05],
      armR: [-.15, 0, .25], foreR: [0, 0, .3], handR: [0, 0, .1], armL: [.15, 0, .2], foreL: [0, 0, .35], handL: [0, 0, .1] },
    aim: { armR: [.1, 0, 1.25], foreR: [0, 0, -.25], handR: [0, 0, -.1], armL: [-.05, 0, 1.2], foreL: [0, 0, -.25], handL: [0, 0, -.1],
      chest: [0, .1, 0], head: [0, -.1, 0] },
    kick: { armR: [0, 0, .45], foreR: [0, 0, .2], chest: [0, 0, .05] },
    kickL: { armL: [0, 0, .45], foreL: [0, 0, .2], chest: [0, 0, .05] },
    brace: { armR: [0, 0, .5], armL: [0, 0, .5], foreR: [0, 0, .5], foreL: [0, 0, .5] },
  },
  rifle: {
    stance: { spine: [0, -.05, -.02], chest: [0, -.1, 0], head: [0, .1, .02],
      armR: [-.2, 0, .25], foreR: [0, 0, 1.25], handR: [0, 0, -.3], armL: [.3, 0, .6], foreL: [0, 0, .3] },
    aim: { armR: [-.25, 0, .2], foreR: [0, 0, .1], handR: [0, 0, .22], armL: [0, 0, .7], foreL: [0, 0, -.1],
      chest: [0, .2, 0], head: [0, -.15, -.12] },
    kick: { chest: [0, 0, .18], armR: [0, 0, -.12], head: [0, 0, .1] },
    brace: { armL: [0, 0, .3], foreL: [0, 0, .3] },
  },
  staff: {
    stance: { spine: [0, -.05, -.02], chest: [0, -.1, 0], head: [0, .1, .02],
      armR: [-.18, 0, .15], foreR: [0, 0, 1.42], armL: [.12, 0, .2], foreL: [0, 0, .55], handL: [0, 0, .3] },
    aim: { armR: [-.05, 0, 1.75], foreR: [0, 0, -1.1], handR: [0, 0, -.6], armL: [0, 0, .9], foreL: [0, 0, -.5], spine: [0, 0, .08], head: [0, 0, .12] },
    kick: { armR: [0, 0, -.6], handR: [0, 0, -.5], spine: [0, 0, -.15], armL: [0, 0, -.2] },
    brace: { armL: [0, 0, .6], foreL: [0, 0, .2] },
  },
  arbalest: {
    stance: { spine: [0, -.08, -.03], chest: [0, -.12, 0], head: [0, .1, .03],
      armR: [-.12, 0, .1], foreR: [0, 0, .95], handR: [0, 0, -1.05], armL: [.15, 0, .55], foreL: [0, 0, .55] },
    aim: { armR: [-.3, 0, .5], foreR: [0, 0, .55], handR: [0, 0, -1.05], armL: [0, 0, .75], foreL: [0, 0, -.15], chest: [0, .2, 0], head: [0, -.1, -.1] },
    kick: { armR: [0, 0, .25], foreR: [0, 0, -.2], chest: [0, 0, .1] },
    brace: { armL: [0, 0, .4], foreL: [0, 0, .4] },
  },
  cannon: {
    stance: { spine: [0, -.05, -.03], armR: [-.1, 0, .2], foreR: [0, 0, .2], armL: [.1, 0, .3], foreL: [0, 0, .5] },
    aim: { armR: [0, 0, 1.3], foreR: [0, 0, -.1] },
    kick: { armR: [0, 0, .3], chest: [0, 0, .12] },
    brace: { armL: [0, 0, .6] },
  },
};
STYLES.heavy.aim = { armR: [0, 0, .6], armL: [0, 0, .4] };
const UPPER = ['spine', 'chest', 'neck', 'head', 'collarR', 'collarL', 'armR', 'armL', 'foreR', 'foreL', 'handR', 'handL'];
const ZERO = [0, 0, 0];

// m: t, seed, crouch, travel, run, stride, swing, flip, draw, fire, shot,
// cast, recoil, heavyHit, brace, kneel, fall, speed. dt is scene time.
export function pose(a, m, dt) {
  const b = a.bones, st = a.state ||= { springs: {} }, recipe = a.recipe;
  const style = STYLES[recipe.style] || STYLES.blade, heavy = !!recipe.heavy, p = {};
  add(p, style.stance);
  const breathe = Math.sin(m.t * (heavy ? 1.8 : 2.3) + m.seed), bob = .5 + .5 * Math.sin(m.t * (heavy ? 4.4 : 6.9) + m.seed * 1.7);
  add(p, { chest: [0, 0, .028 * breathe], spine: [0, 0, -.012 * breathe], head: [0, 0, -.018 * breathe],
    armR: [0, 0, .035 * breathe], armL: [0, 0, .035 * breathe], handR: [0, 0, .05 * Math.sin(m.t * 1.7 + m.seed)], foreR: [0, 0, .03 * Math.sin(m.t * 1.3 + m.seed * 2)] });
  add(p, { spine: [0, 0, -.32], chest: [0, 0, -.1], armR: [0, 0, -.35], armL: [0, 0, -.2], head: [0, 0, .25] }, m.crouch || 0);
  add(p, style.run, m.run || 0);
  if (m.swing >= 0) { st.sw = m.swing; st.hold = 1; } else st.hold = Math.max(0, (st.hold || 0) - dt / .16);
  if (style.swing && st.hold > 0) add(p, sample(style.swing, st.sw ?? 0), m.swing >= 0 ? 1 : ease(st.hold));
  if (style.aim) add(p, style.aim, m.draw || 0);
  add(p, recipe.caster ? style.aim : style.brace, m.cast || 0);
  if (m.fire >= 0 && style.kick) add(p, m.shot % 2 && style.kickL ? style.kickL : style.kick, clamp(m.fire / .035) * decay(m.fire, .12));
  add(p, style.brace, m.brace || 0);
  const hit = (m.recoil || 0) * (m.heavyHit ? 1.5 : 1);
  add(p, { spine: [0, 0, .32], chest: [0, 0, .2], neck: [0, 0, .12], head: [0, 0, .3], armR: [-.15, 0, -.35], armL: [.15, 0, -.3], foreR: [0, 0, .3], foreL: [0, 0, .3] }, hit);
  add(p, { spine: [0, 0, -.42], chest: [0, 0, -.15], head: [0, 0, .3], armR: [0, 0, .4], foreR: [0, 0, -.2], armL: [.2, 0, .2] }, m.kneel || 0);
  add(p, { armR: [-.9, 0, .6], armL: [.9, 0, .6], head: [0, 0, .4], spine: [0, 0, .2] }, m.fall || 0);
  const tuck = m.flip >= 0 ? Math.sin(Math.PI * m.flip) : 0;
  add(p, { spine: [0, 0, -.35], head: [0, 0, -.2], armR: [-.4, 0, .9], armL: [.4, 0, .9], foreR: [0, 0, .6], foreL: [0, 0, .6] }, tuck * (recipe.acrobat ? 1 : .25));
  for (const name of UPPER) if (b[name]) { const r = p[name] || ZERO; b[name].rotation.set(r[0], r[1], r[2]); }
  // Hips carry the knee bounce, crouch, Last Stand and the flip's lift and spin.
  const drop = (heavy ? .035 : .055) + (style.low || 0) + bob * (heavy ? .008 : .018) + (m.crouch || 0) * .14 + (m.kneel || 0) * .4;
  const spin = m.flip >= 0 && recipe.acrobat ? Math.PI * 2 * ease(m.flip) : 0;
  const lean = m.flip >= 0 && !recipe.acrobat ? .22 * tuck : 0;
  b.hips.position.set(a.rest.hips.x, a.rest.hips.y - drop + (m.hop || 0), a.rest.hips.z);
  b.hips.rotation.set(0, 0, spin + lean);
  legs(a, m, spin + lean, tuck);
  chains(a, m, p, spin, dt);
}

// Feet: lead foot forward, rear foot back, a sprint cycle while dashing,
// one knee down for Last Stand, tucked through the backflip.
function legs(a, m, lean, tuck) {
  const b = a.bones, h = b.hips.position, w = a.recipe.acrobat ? tuck : tuck * .3;
  const front = a.recipe.heavy ? .12 : .15, back = a.recipe.heavy ? -.08 : -.11;
  for (const [side, base, phase] of [['L', front, 0], ['R', back, Math.PI]]) {
    const off = a.rest['thigh' + side], c = Math.cos(lean), s = Math.sin(lean);
    const hip = { x: h.x + off.x * c - off.y * s, y: h.y + off.x * s + off.y * c };
    let fx = base, fy = .1;
    if (m.run) { const q = (m.stride || 0) + phase; fx = mix(base, .05 + .3 * Math.sin(q), m.run); fy = .1 + m.run * .14 * Math.max(0, Math.cos(q)); }
    if (m.kneel) { fx = mix(fx, side === 'L' ? .27 : -.3, m.kneel); fy = mix(fy, side === 'L' ? .1 : .14, m.kneel); }
    legIK(b, side, hip, lean, fx, fy);
    if (w > 0) {
      const thigh = b['thigh' + side].rotation, shin = b['shin' + side].rotation, foot = b['foot' + side].rotation;
      thigh.z = mix(thigh.z, side === 'L' ? 1.35 : 1.1, w);
      shin.z = mix(shin.z, -1.95, w);
      foot.z = mix(foot.z, .5, w);
    }
  }
}
// Capes and hair hang against the torso's lean, trail behind fast motion and
// stir in a light wind; the halo bobs and the Mage's rune rings orbit.
function chains(a, m, p, spin, dt) {
  const b = a.bones, st = a.state, s = st.springs, z = n => (p[n] || ZERO)[2];
  dt = Math.min(dt, 1 / 30);
  const torso = b.hips.rotation.z - spin * .5 + z('spine') + z('chest'), head = torso + z('neck') + z('head');
  const drag = -clamp((m.speed || 0) * .11, -1.1, 1.1);
  const wind = .07 * Math.sin(m.t * 1.6 + m.seed) + .035 * Math.sin(m.t * 3.3 + m.seed * 2), flutter = .05 * Math.sin(m.t * 2.2 + m.seed * 3);
  const run = (prefix, base, k) => {
    for (let i = 0; i < 3; i++) {
      const bone = b[prefix + i];
      if (!bone) return;
      const target = (i ? 0 : base) + drag * (i ? .35 : .55) + wind * (i ? .5 : 1) * k;
      bone.rotation.z = spring(s, prefix + i + 'z', target, dt, 70 - i * 15, 9);
      bone.rotation.x = spring(s, prefix + i + 'x', flutter * (i + 1) * k, dt, 50, 7);
    }
  };
  run('cape', -torso - .05, 1);
  run('hair', -head * .8 - .05, .6);
  run('scarf', -(torso + z('neck')) * .3, 1.2);
  if (b.halo) { b.halo.position.y = a.rest.halo.y + .025 * Math.sin(m.t * 2.1); b.halo.rotation.set(0, m.t * .7, 0); }
  if (b.rune0) {
    st.rune = (st.rune || 0) + dt * (.9 + 3 * Math.max(m.draw || 0, m.cast || 0));
    b.rune0.rotation.set(.18, st.rune, .06);
    b.rune1.rotation.set(-.22, -st.rune * 1.35, -.05);
  }
}
export { STYLES };
