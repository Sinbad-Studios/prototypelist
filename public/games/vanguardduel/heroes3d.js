import * as T from 'three';
import { CLOTH, GEM, GLOW, GOLD, HAIR, Kit, LEATHER, M, METAL, OUTLINE, SKIN, V, along, ellipsoid, extrude,
  ghostMaterials, heroMaterial, lathe, sculpt, skeleton, smoothstep as ss, torus, tube, wave } from './rig.js';

// v5 heroes: smooth stylised anime figures, about 6.5 heads tall. Class
// colours carry the identity; team colour sits on sashes, trims, eye glow,
// rim light and the floor ring so mirror matches stay readable.
export const TEAM = [
  { cloth: 0x2a5fc4, deep: 0x172a5c, glow: 0x7af6ff, rim: 0x8fdcff, ring: 0x46d8ff, trail: 0x8ff3ff },
  { cloth: 0xc0283f, deep: 0x521226, glow: 0xffa14e, rim: 0xffa37f, ring: 0xff5a5f, trail: 0xffb26b },
];
const R = s => s > 0 ? 'R' : 'L';
const HEAD = V(0, 2.04, 0);

// Cloth sheet from fn(u, v) → point, u across and v down; smooth normals.
function sheet(fn, nu = 8, nv = 10) {
  const g = new T.PlaneGeometry(1, 1, nu, nv), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const p = fn(pos.getX(i) + .5, .5 - pos.getY(i));
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  return g;
}
const chain = (names, cuts, soft = .1) => along(p => -p.y, names.flatMap((n, i) => i < cuts.length ? [n, -cuts[i]] : [n]), soft);
const sway = (top, bottom, amount = 1) => p => wave(CLOTH, amount * ss(top, bottom, p.y));

// Base figure: torso, neck, legs with boots, arms with fists. o.w widens
// the frame, o.bulk thickens the limbs.
function figure(k, o) {
  const w = o.w ?? 1, b = o.bulk ?? 1;
  k.add(lathe([[.05, .97], [.14 * w, 1], [.168 * w, 1.08], [.158 * w, 1.2], [.142 * w, 1.31], [.155 * w, 1.42],
    [.178 * w, 1.54], [.188 * w, 1.63], [.165 * w, 1.71], [.1, 1.76], [.05, 1.78]], 22, .7),
    { color: o.suit, surf: CLOTH, skin: along(p => p.y, ['hips', 1.17, 'spine', 1.4, 'chest'], .07) });
  k.add(tube([V(0, 1.7, 0), V(.008, 1.82, 0), V(.012, 1.9, 0)], [.05, .043, .04], { seg: 5, radial: 12, cap0: false }),
    { color: o.skin, surf: SKIN, skin: along(p => p.y, ['chest', 1.76, 'neck', 1.86, 'head'], .03) });
  for (const s of [1, -1]) {
    const z = s * .1 * w, n = R(s), boot = o.boots ?? 0x3a2a24, az = s * .2 * w;
    k.add(tube([V(0, 1.08, z * .85), V(.012, .83, z), V(.022, .56, z), V(.008, .33, z), V(0, .13, z)],
      [.108 * b * w, .09 * b, .068 * b, .064 * b, .05 * b], { seg: 18, radial: 12, cap0: false }),
      { color: o.legs, surf: CLOTH, skin: along(p => p.y, ['foot' + n, .15, 'shin' + n, .56, 'thigh' + n, 1, 'hips'], .05) });
    k.add(tube([V(.008, o.bootTop ?? .42, z), V(.006, .26, z), V(0, .11, z)], [.064 * b, .06 * b, .057 * b], { seg: 6, radial: 12 }),
      { color: boot, surf: LEATHER, skin: along(p => p.y, ['foot' + n, .15, 'shin' + n], .04) });
    k.add(ellipsoid(.1 * b, .052, .06 * b, 16, 8), { m: M(V(.062, .052, z)), color: boot, surf: LEATHER, bone: 'foot' + n });
    k.add(ellipsoid(.106 * b, .016, .064 * b, 16, 4), { m: M(V(.062, .014, z)), color: 0x1f1714, surf: LEATHER, bone: 'foot' + n });
    k.add(tube([V(0, 1.75, az * .7), V(0, 1.6, az), V(.008, 1.41, az + s * .01), V(.012, 1.26, az + s * .01), V(.008, 1.13, az + s * .01)],
      [.066 * b, .056 * b, .045 * b, .042 * b, .035 * b], { seg: 16, radial: 11 }),
      { color: o.sleeve ?? o.suit, surf: CLOTH, skin: along(p => p.y, ['hand' + n, 1.15, 'fore' + n, 1.41, 'arm' + n, 1.7, 'collar' + n], .045) });
    const glove = o.gloves ?? o.skin, gs = o.gloves ? LEATHER : SKIN;
    k.add(ellipsoid(.046 * b, .055, .041 * b, 12, 8), { m: M(V(.008, 1.065, az + s * .01)), color: glove, surf: gs, bone: 'hand' + n });
    k.add(ellipsoid(.017, .03, .017, 8, 6), { m: M(V(.04, 1.08, az + s * .006), [0, 0, -.5]), color: glove, surf: gs, bone: 'hand' + n });
  }
}

// Sculpted head: rounded cranium, tapered jaw and chin, a flat anime face,
// large glowing eyes with a dark lash line and a white catchlight.
function face(k, o) {
  const g = sculpt(ellipsoid(1, 1, 1, 30, 22), v => {
    const low = ss(.2, -1, v.y);
    v.z *= 1 - .4 * low;
    v.x *= v.x < 0 ? 1 - .5 * low : 1 - .08 * low;
    if (v.x > -.3) v.x += .13 * low * low;
    v.y *= 1 + .14 * low;
    if (v.x < 0 && v.y > -.4) v.x *= 1.07;
    if (v.x > .5) v.x = .5 + (v.x - .5) * .5;
  });
  k.add(g, { m: M(HEAD, [0, 0, 0], [.148, .162, .13]), color: o.skin, surf: SKIN, bone: 'head' });
  for (const s of [1, -1]) {
    const at = (x, y, dz = 0) => V(x, y, s * (.049 + dz)), turn = [0, -s * .38, 0];
    k.add(ellipsoid(.008, .021, .018, 10, 8), { m: M(at(.106, 2.03), turn), color: 0xf7f4ee, surf: SKIN, bone: 'head' });
    k.add(ellipsoid(.008, .018, .012, 10, 8), { m: M(at(.11, 2.027, -.002), turn), color: o.eye, surf: GLOW, bone: 'head' });
    k.add(ellipsoid(.004, .008, .005, 6, 4), { m: M(at(.115, 2.025, -.002), turn), color: 0x10131f, bone: 'head' });
    k.add(ellipsoid(.003, .0045, .0035, 6, 4), { m: M(at(.117, 2.034, .002)), color: 0xffffff, surf: GLOW, bone: 'head' });
    k.add(tube([at(.102, 2.044, -.02), at(.11, 2.052, -.004), at(.108, 2.05, .014), at(.1, 2.04, .026)], [.004, .0048, .004, .0015], { seg: 6, radial: 5, cap1: false }), { color: 0x1b1222, bone: 'head' });
    k.add(tube([at(.103, 2.074, -.022), at(.111, 2.081), at(.104, 2.078, .024)], .0042, { seg: 4, radial: 5 }), { color: o.brow ?? o.hair, surf: HAIR, bone: 'head' });
    k.add(ellipsoid(.018, .034, .012, 8, 6), { m: M(V(-.01, 2.02, s * .128), [s * .2, 0, .1]), color: o.skin, surf: SKIN, bone: 'head' });
  }
  k.add(tube([V(.101, 1.957, -.008), V(.103, 1.955, 0), V(.101, 1.957, .008)], .0017, { seg: 3, radial: 4 }), { color: 0xb0645a, bone: 'head' });
}

// Ribbon locks taper to a point. `ref` is the lock's wide direction.
function lock(k, pts, r, color, { ref = V(0, 0, 1), skin = null, bone = 'head', flat = .45 } = {}) {
  k.add(tube(pts, [r, r * .85, r * .45, .002], { seg: 9, radial: 7, flat, ref, cap1: false }), { color, surf: HAIR, skin, bone });
}
const HAIR_CHAIN = [['hair0', 'head', -.15, .2, 0], ['hair1', 'hair0', -.03, -.22, 0], ['hair2', 'hair1', 0, -.24, 0]];
const hairSkin = chain(['head', 'hair0', 'hair1', 'hair2'], [2.0, 1.83, 1.6], .08);

// style: bangs count, 'spiky' | 'long' | 'tail' back, side locks, cap.
function hair(k, o, { bangs = 5, back = null, sides = true, cap = true, top = true } = {}) {
  const c = o.hair;
  if (cap) k.add(ellipsoid(.158, .172, .146, 24, 14, { theta: Math.PI * .62 }), { m: M(V(-.012, 2.055, 0), [0, 0, .75]), color: c, surf: HAIR, bone: 'head' });
  for (let i = 0; i < bangs; i++) {
    const f = bangs > 1 ? i / (bangs - 1) * 2 - 1 : 0, z = f * .085, drop = (i % 2) * .018;
    lock(k, [V(.1, 2.14, z * .8), V(.135, 2.1, z * 1.05), V(.128, 2.06 - drop, z * 1.18 + f * .01)], .03, c);
  }
  if (sides) for (const s of [1, -1]) {
    lock(k, [V(.05, 2.1, s * .125), V(.085, 2.0, s * .135), V(.07, 1.91, s * .125)], .026, c, { ref: V(1, 0, 0) });
  }
  if (back === 'spiky') {
    for (let i = 0; i < 7; i++) {
      const f = i / 6 * 2 - 1, z = f * .1, up = 1 - Math.abs(f);
      lock(k, [V(-.04, 2.15 + up * .03, z * .8), V(-.17, 2.16 + up * .05, z * 1.15), V(-.27, 2.08 + up * .11 - (i % 2) * .05, z * 1.35)], .042, c);
    }
    if (top) for (let i = 0; i < 3; i++) {
      const z = (i - 1) * .06;
      lock(k, [V(.02, 2.17, z), V(-.04, 2.27, z * 1.1), V(-.13, 2.31 - i % 2 * .03, z * 1.3)], .04, c);
    }
  } else if (back === 'long') {
    for (let i = 0; i < 5; i++) {
      const f = i / 4 * 2 - 1, z = f * .1;
      lock(k, [V(-.1, 2.13, z * .7), V(-.165, 1.93, z * 1.05), V(-.18, 1.66, z * 1.18), V(-.16, 1.38 - (i % 2) * .06, z * 1.25)], .05, c, { skin: hairSkin });
    }
  } else if (back === 'tail') {
    k.add(torus(.032, .011, Math.PI * 2, 6, 14), { m: M(V(-.155, 2.08, 0), [0, Math.PI / 2, .5]), color: o.ribbon ?? 0xd94b4b, surf: CLOTH, bone: 'head' });
    k.add(tube([V(-.16, 2.08, 0), V(-.23, 1.97, 0), V(-.255, 1.78, 0), V(-.235, 1.58, 0)], [.04, .046, .034, .003], { seg: 12, radial: 9, cap1: false }),
      { color: c, surf: HAIR, skin: hairSkin });
  }
}

// Flowing cloth. Capes and scarf tails hang on spring-driven bone chains
// and also ripple in the vertex shader, more toward the hem.
const CAPE_CHAIN = [['cape0', 'chest', -.15, .14, 0], ['cape1', 'cape0', -.02, -.36, 0], ['cape2', 'cape1', -.02, -.36, 0]];
const capeSkin = chain(['chest', 'cape0', 'cape1', 'cape2'], [1.62, 1.36, 1.02], .12);
function cape(k, color, { top = 1.72, length = 1.02, width = .36, flare = .22, tattered = false } = {}) {
  k.add(sheet((u, v) => {
    const jag = tattered ? Math.abs(((u * 6) % 1) - .5) * .16 * v ** 5 : 0;
    return V(-.13 - .035 * Math.sin(Math.PI * u) * (1 - .5 * v) - .15 * v * v, top - v * length + jag, (u - .5) * (width + flare * v));
  }, 10, 12), { color, surf: sway(top - .12, top - length, 1), skin: capeSkin });
}
const SCARF_CHAIN = [['scarf0', 'neck', -.1, -.02, 0], ['scarf1', 'scarf0', -.12, -.14, 0], ['scarf2', 'scarf1', -.12, -.12, 0]];
function scarf(k, color, { tails = 2, reach = .5 } = {}) {
  k.add(torus(.085, .036, Math.PI * 2, 9, 24), { m: M(V(.006, 1.79, 0), [Math.PI / 2, -.12, 0], [.95, 1, 1]), color, surf: CLOTH,
    skin: along(p => p.y, ['chest', 1.79, 'neck'], .03) });
  for (let i = 0; i < tails; i++) {
    const z = (i - (tails - 1) / 2) * .075, d = reach;
    k.add(tube([V(-.08, 1.79, z), V(-.08 - d * .3, 1.69, z * 1.5), V(-.08 - d * .65, 1.58, z * 2.1), V(-.08 - d, 1.47 - i * .06, z * 2.6)],
      [.05, .048, .042, .018], { seg: 14, radial: 8, flat: .2, ref: V(0, 1, 0), cap1: false }),
      { color, surf: p => wave(CLOTH, ss(-.12, -.5, p.x)), skin: along(p => -p.x, ['neck', .14, 'scarf0', .25, 'scarf1', .38, 'scarf2'], .06) });
  }
}
// Head shell open over the face, a peak at the back and a shoulder mantle.
function hood(k, color, { mask = null, peak = true, mantle = true, lining = null } = {}) {
  k.add(ellipsoid(.192, .205, .182, 26, 16, { phi0: Math.PI + .9, phi: Math.PI * 2 - 1.8, theta: Math.PI * .8 }),
    { m: M(V(-.022, 2.065, 0), [0, 0, .14]), color, surf: CLOTH, bone: 'head', shade: lining && ((p, c) => p.x > .09 ? c.set(lining) : c) });
  if (peak) k.add(tube([V(-.1, 2.19, 0), V(-.2, 2.17, 0), V(-.28, 2.07, 0)], [.07, .045, .004], { seg: 8, radial: 10, cap1: false }), { color, surf: CLOTH, bone: 'head' });
  if (mantle) k.add(lathe([[.245, 1.48], [.235, 1.57], [.205, 1.67], [.135, 1.77], [.085, 1.86]], 24, .84),
    { color, surf: CLOTH, skin: along(p => p.y, ['chest', 1.8, 'neck'], .04) });
  if (mask) k.add(ellipsoid(.128, .088, .118, 20, 10, { theta0: Math.PI * .46, theta: Math.PI * .54 }), { m: M(V(.014, 1.99, 0)), color: mask, surf: CLOTH, bone: 'head' });
}
// Long skirt or coat tail from the waist; `open` leaves a front gap (radians).
function robe(k, color, { top = 1.3, hem = .06, flare = .36, depth = .84, open = 0, sway: amount = .5 } = {}) {
  const prof = [[flare, hem], [flare * .8, hem + (top - hem) * .4], [.2, top - .24], [.165, top]];
  const g = open ? lathe(prof, 26, depth, Math.PI / 2 + open, Math.PI * 2 - 2 * open) : lathe(prof, 26, depth);
  k.add(g, { color, surf: p => wave(CLOTH, amount * ss(top - .2, hem, p.y)), skin: p => {
    const leg = ss(.02, .15, Math.abs(p.z)) * ss(top - .12, hem + .35, p.y) * .55;
    return [['hips', 1 - leg], [p.z > 0 ? 'thighR' : 'thighL', leg]];
  } });
}

// Armour. Plates are sculpted lathes with a forward chest bulge and gold
// trim rings; pauldrons stack shrinking domes that follow the upper arm.
const ring = (k, r, y, color, { depth = .74, tube: t = .011, bone = 'chest', x = 0 } = {}) =>
  k.add(torus(r, t, Math.PI * 2, 6, 30), { m: M(V(x, y, 0), [Math.PI / 2, 0, 0], [depth, 1, 1]), color, surf: GOLD, bone });
function cuirass(k, metal, trim, { w = 1, bulge = 1.14, low = 1.33, abs = 2, alt = null } = {}) {
  k.add(sculpt(lathe([[.158 * w, low], [.172 * w, 1.43], [.196 * w, 1.53], [.207 * w, 1.62], [.182 * w, 1.71], [.112, 1.775]], 24, .76),
    v => { if (v.x > 0) v.x *= bulge; }), { color: metal, surf: METAL, skin: along(p => p.y, ['spine', 1.43, 'chest'], .05) });
  ring(k, .2 * w, 1.535, trim, { depth: .76 * bulge });
  for (let i = 0; i < abs; i++) {
    const y = 1.3 - i * .075;
    k.add(lathe([[.158 * w, y - .045], [.166 * w, y], [.158 * w, y + .035]], 22, .75), { color: i % 2 ? alt ?? trim : metal, surf: METAL, bone: i ? 'hips' : 'spine' });
  }
}
function pauldrons(k, metal, trim, { size = 1, layers = 2, w = 1 } = {}) {
  for (const s of [1, -1]) for (let i = 0; i < layers; i++) {
    const r = (.11 - i * .017) * size, n = R(s);
    k.add(ellipsoid(r, r * .72, r * .96, 18, 9, { theta: Math.PI * .56 }), { m: M(V(-.005, 1.765 - i * .058 * size, s * (.205 * w + .015)), [s * (.5 + i * .22), 0, 0]),
      color: metal, surf: METAL, skin: () => [['arm' + n, .7], ['collar' + n, .3]] });
    k.add(torus(r * .97, .008 * size, Math.PI * 2, 5, 26), { m: M(V(-.005, 1.765 - i * .058 * size - r * .03, s * (.205 * w + .015)), [Math.PI / 2 + s * (.5 + i * .22), 0, 0]),
      color: trim, surf: GOLD, skin: () => [['arm' + n, .7], ['collar' + n, .3]] });
  }
}
function belt(k, color, buckle, { w = 1, y = 1.12, sash = null } = {}) {
  ring(k, .166 * w, y, color, { tube: .022, bone: 'hips', depth: .72 });
  k.add(ellipsoid(.018, .03, .036, 10, 8), { m: M(V(.124 * w, y, 0)), color: buckle, surf: GOLD, bone: 'hips' });
  if (sash) k.add(tube([V(-.05, y - .01, .13 * w), V(-.09, y - .14, .15 * w), V(-.1, y - .3, .14 * w)], [.034, .03, .012], { seg: 8, radial: 6, flat: .3, ref: V(1, 0, 0), cap1: false }),
    { color: sash, surf: p => wave(CLOTH, ss(y, y - .3, p.y)), skin: along(p => p.y, ['thighR', y - .12, 'hips'], .08) });
}
// Forearm bracers, shin guards with knee cops, and hip tassets.
function bracers(k, color, { w = 1, surf = LEATHER, len = .2 } = {}) {
  for (const s of [1, -1]) {
    const z = s * .21 * w, n = R(s);
    k.add(tube([V(.012, 1.35, z), V(.012, 1.35 - len, z)], [.05, .043], { seg: 4, radial: 12 }), { color, surf, bone: 'fore' + n });
  }
}
function greaves(k, color, cop, { w = 1, b = 1 } = {}) {
  for (const s of [1, -1]) {
    const z = s * .1 * w, n = R(s);
    k.add(tube([V(.016, .52, z), V(.012, .34, z), V(.006, .16, z)], [.066 * b, .064 * b, .06 * b], { seg: 6, radial: 12 }), { color, surf: METAL, bone: 'shin' + n });
    k.add(ellipsoid(.05 * b, .06, .062 * b, 12, 8, { theta: Math.PI * .7 }), { m: M(V(.06, .58, z), [0, 0, -1.3]), color: cop, surf: GOLD, bone: 'shin' + n });
  }
}
function tassets(k, color, trim, { w = 1, low = .8 } = {}) {
  k.add(lathe([[.21 * w, low], [.19 * w, (low + 1.12) / 2], [.172 * w, 1.12]], 24, .8), { color, surf: METAL,
    skin: p => { const leg = ss(.03, .14, Math.abs(p.z)) * .45; return [['hips', 1 - leg], [p.z > 0 ? 'thighR' : 'thighL', leg]]; } });
  ring(k, .205 * w, low + .02, trim, { tube: .01, bone: 'hips', depth: .8 });
}

// Weapon space: the handle runs along +y and the flats face ±z. `held`
// turns it to point forward (+x) from the fist; `raw` keeps bind axes.
// point() gives an anchor in the grip bone's frame for trails and muzzles.
const TURN = new T.Matrix4().makeRotationZ(-Math.PI / 2);
function held(k, at, bone, raw = false) {
  const p = at[bone], W = new T.Matrix4().makeTranslation(p.x, p.y, p.z);
  if (!raw) W.multiply(TURN);
  return { add: (geo, o = {}) => k.add(geo, { ...o, m: o.m ? W.clone().multiply(o.m) : W.clone(), bone }),
    point: (x, y, z = 0) => raw ? V(x, y, z) : V(x, y, z).applyMatrix4(TURN) };
}
const leaf = pts => { const s = new T.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map(([x, y]) => new T.Vector2(x, y))); return s; };

function sword(k, at, team, { bone = 'gripR', length = 1, metal = 0xd5dfeb, gold = 0xe2b04f } = {}) {
  const h = held(k, at, bone), L = length;
  h.add(tube([V(0, -.1, 0), V(0, .1, 0)], .019, { seg: 3, radial: 8 }), { color: 0x3a2622, surf: LEATHER });
  h.add(ellipsoid(.028, .033, .028, 10, 8), { m: M(V(0, -.125, 0)), color: gold, surf: GOLD });
  h.add(tube([V(-.13, .148, 0), V(-.06, .126, 0), V(0, .12, 0), V(.06, .126, 0), V(.13, .148, 0)], [.011, .015, .021, .015, .011], { seg: 10, radial: 8 }), { color: gold, surf: GOLD });
  for (const z of [.017, -.017]) h.add(ellipsoid(.016, .02, .006, 8, 6), { m: M(V(0, .122, z)), color: team.glow, surf: GLOW });
  const s = new T.Shape();
  s.moveTo(-.034, .13); s.lineTo(.034, .13); s.lineTo(.03, .12 + .74 * L); s.quadraticCurveTo(.02, .12 + .86 * L, 0, .14 + .9 * L);
  s.quadraticCurveTo(-.02, .12 + .86 * L, -.03, .12 + .74 * L); s.lineTo(-.034, .13);
  h.add(extrude(s, .011, .0045, 8), { color: metal, surf: METAL });
  // Rune fuller: glowing glyph strokes on both flats.
  for (const z of [.0102, -.0102]) for (let i = 0; i < 6; i++) {
    const y = .22 + i * .1 * L;
    h.add(ellipsoid(.0045, .028, .0016, 6, 4), { m: M(V(0, y, z), [0, 0, i % 2 ? .35 : -.35]), color: team.glow, surf: GLOW });
  }
  return { base: h.point(0, .22), tip: h.point(0, .14 + .9 * L), bone };
}
// Recurve: limbs bend toward the archer (−x in weapon space), tips recurve.
function bow(k, at, { bone = 'gripL', wood = 0x8b5a2b, horn = 0xefe2c4 } = {}) {
  const h = held(k, at, bone);
  for (const s of [1, -1]) {
    const P = (x, y) => V(x, s * y, 0);
    h.add(tube([P(0, .05), P(-.035, .25), P(-.088, .44), P(-.104, .55), P(-.082, .63)], [.024, .021, .016, .012, .009],
      { seg: 14, radial: 8, flat: .55, ref: V(0, 0, 1) }), { color: wood, surf: LEATHER });
    h.add(tube([P(-.098, .585), P(-.082, .63), P(-.06, .655)], [.011, .01, .006], { seg: 4, radial: 6 }), { color: horn, surf: GOLD });
  }
  h.add(tube([V(0, -.085, 0), V(0, .085, 0)], .027, { seg: 3, radial: 10 }), { color: 0x4a2a1e, surf: LEATHER });
  return { top: h.point(-.075, .645), bottom: h.point(-.075, -.645), rest: h.point(-.075, 0), front: h.point(.02, 0), bone };
}
function quiver(k, color, fletch, team) {
  k.add(tube([V(-.17, 1.3, -.08), V(-.2, 1.5, -.02), V(-.22, 1.74, .06)], [.052, .055, .058], { seg: 6, radial: 12 }), { color, surf: LEATHER, bone: 'chest' });
  k.add(torus(.058, .008, Math.PI * 2, 5, 20), { m: M(V(-.216, 1.69, .045), [Math.PI / 2, 0, 0]), color: team.cloth, surf: GOLD, bone: 'chest' });
  for (let i = 0; i < 4; i++) {
    const z = .05 + (i - 1.5) * .022, base = V(-.22 + (i % 2) * .012, 1.77, z);
    k.add(tube([base, V(base.x - .02, base.y + .1, z + .01)], .004, { seg: 2, radial: 4 }), { color: 0xd8c39a, surf: LEATHER, bone: 'chest' });
    k.add(tube([V(base.x - .015, base.y + .06, z), V(base.x - .03, base.y + .14, z + .015)], [.016, .006], { seg: 3, radial: 5, flat: .25, ref: V(1, 0, 0) }),
      { color: i % 2 ? fletch : 0xf6f1e4, surf: CLOTH, bone: 'chest' });
  }
}

// Tower shield strapped to the left forearm, facing forward: team face,
// gold rim and filigree scrolls, a boss with a glowing gem.
function towerShield(k, team, gold = 0xe0aa45) {
  const c = V(.16, 1.2, -.255), s = new T.Shape();
  s.moveTo(0, .48); s.quadraticCurveTo(.2, .47, .27, .4); s.lineTo(.27, -.02); s.quadraticCurveTo(.25, -.28, 0, -.5);
  s.quadraticCurveTo(-.25, -.28, -.27, -.02); s.lineTo(-.27, .4); s.quadraticCurveTo(-.2, .47, 0, .48);
  const S = M(c, [0, Math.PI / 2, 0]), skin = () => [['foreL', .8], ['armL', .2]];
  k.add(extrude(s, .03, .012, 10), { m: S, color: team.cloth, surf: [.35, .55, 0, 0], skin });
  const face = (x, y, d = .031) => V(c.x + d, c.y + y, c.z - x);
  const rim = s.getSpacedPoints(64).map(p => face(p.x * .97, p.y * .97, .03));
  k.add(tube(rim, .013, { seg: 90, radial: 6, cap0: false, cap1: false }), { color: gold, surf: GOLD, skin });
  for (const sx of [1, -1]) {
    k.add(tube([face(0, .3), face(sx * .1, .26), face(sx * .15, .12), face(sx * .08, .05), face(sx * .13, -.06), face(sx * .05, -.25)], .007,
      { seg: 24, radial: 5 }), { color: gold, surf: GOLD, skin });
  }
  k.add(tube([face(0, .4), face(0, -.4)], .008, { seg: 6, radial: 5 }), { color: gold, surf: GOLD, skin });
  k.add(ellipsoid(.024, .07, .07, 14, 10), { m: M(face(0, .1, .04)), color: gold, surf: GOLD, skin });
  k.add(ellipsoid(.02, .04, .04, 10, 8), { m: M(face(0, .1, .062)), color: team.glow, surf: GLOW, skin });
}
function warhammer(k, at, { metal = 0x9aa7b8, gold = 0xe0aa45 } = {}) {
  const h = held(k, at, 'gripR');
  h.add(tube([V(0, -.3, 0), V(0, .62, 0)], [.022, .02], { seg: 6, radial: 9 }), { color: 0x4a3326, surf: LEATHER });
  for (const y of [-.3, .1, .5]) h.add(torus(.026, .008, Math.PI * 2, 5, 14), { m: M(V(0, y, 0), [Math.PI / 2, 0, 0]), color: gold, surf: GOLD });
  h.add(tube([V(-.15, .66, 0), V(0, .67, 0), V(.15, .66, 0)], [.07, .08, .07], { seg: 6, radial: 16 }), { color: metal, surf: METAL });
  for (const x of [-.15, .15]) h.add(torus(.072, .012, Math.PI * 2, 6, 18), { m: M(V(x, .66, 0), [0, Math.PI / 2, 0]), color: gold, surf: GOLD });
  h.add(tube([V(-.17, .66, 0), V(-.31, .67, 0)], [.036, .002], { seg: 4, radial: 9, cap1: false }), { color: metal, surf: METAL });
  h.add(tube([V(0, .73, 0), V(0, .88, 0)], [.03, .002], { seg: 4, radial: 9, cap1: false }), { color: metal, surf: METAL });
  return { base: h.point(0, .3), tip: h.point(0, .66), bone: 'gripR' };
}
// Celestial staff: crescent arms cradle a glowing orb above gold wings.
function holyStaff(k, at, team) {
  const h = held(k, at, 'gripR');
  h.add(tube([V(0, -.78, 0), V(0, .74, 0)], [.016, .02], { seg: 6, radial: 9 }), { color: 0xf3ead2, surf: [.4, .6, 0, 0] });
  for (const y of [-.78, -.02, .72]) h.add(torus(.024, .008, Math.PI * 2, 5, 14), { m: M(V(0, y, 0), [Math.PI / 2, 0, 0]), color: 0xe5b84f, surf: GOLD });
  for (const s of [1, -1]) {
    h.add(tube([V(0, .72, 0), V(s * .1, .8, 0), V(s * .112, .92, 0), V(s * .05, 1.01, 0)], [.017, .015, .012, .005], { seg: 12, radial: 7, cap1: false }), { color: 0xe5b84f, surf: GOLD });
    h.add(tube([V(0, .75, 0), V(s * .12, .77, 0), V(s * .21, .7, 0)], [.022, .016, .003], { seg: 8, radial: 6, flat: .3, ref: V(0, 1, 0), cap1: false }), { color: 0xfff4d6, surf: GOLD });
  }
  h.add(ellipsoid(.066, .066, .066, 18, 12), { m: M(V(0, .9, 0)), color: 0x7dffe0, surf: GLOW });
  h.add(ellipsoid(.03, .03, .03, 10, 8), { m: M(V(0, .9, 0)), color: 0xffffff, surf: GLOW });
  return { orb: h.point(0, .9), tip: h.point(0, .9), base: h.point(0, .6), bone: 'gripR' };
}
function crystalStaff(k, at, team) {
  const h = held(k, at, 'gripR');
  h.add(tube([V(0, -.8, 0), V(.01, 0, 0), V(0, .7, 0)], [.017, .02, .021], { seg: 8, radial: 9 }), { color: 0x3b2747, surf: LEATHER });
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    h.add(tube([V(0, .68, 0), V(x * .075, .8, z * .075), V(x * .05, .97, z * .05)], [.012, .01, .004], { seg: 10, radial: 6, cap1: false }), { color: 0xe8b74e, surf: GOLD });
  }
  h.add(ellipsoid(.042, .088, .042, 6, 4), { m: M(V(0, .87, 0)), color: 0xd59bff, surf: GLOW });
  h.add(torus(.075, .006, Math.PI * 2, 4, 24), { m: M(V(0, .87, 0), [Math.PI / 2.4, 0, 0]), color: team.glow, surf: GLOW });
  return { orb: h.point(0, .87), tip: h.point(0, .87), base: h.point(0, .6), bone: 'gripR' };
}

// Engraved revolver in bind axes: the barrel runs down the hanging arm, so
// an outstretched arm aims it. Gold inlay runs along the frame.
function pistol(k, at, bone) {
  const h = held(k, at, bone, true);
  h.add(tube([V(.012, -.02, 0), V(.012, -.3, 0)], [.017, .015], { seg: 4, radial: 10 }), { color: 0x2c2f3a, surf: METAL });
  h.add(tube([V(.012, -.3, 0), V(.012, -.325, 0)], .02, { seg: 2, radial: 10 }), { color: 0xe2b04f, surf: GOLD });
  h.add(ellipsoid(.032, .075, .026, 12, 8), { m: M(V(.008, -.045, 0)), color: 0xb9c3cf, surf: METAL });
  h.add(tube([V(.012, -.06, 0), V(.012, -.13, 0)], .03, { seg: 3, radial: 12 }), { color: 0x8e98a6, surf: METAL });
  h.add(tube([V(0, 0, 0), V(-.045, .045, 0), V(-.072, .078, 0)], [.022, .025, .028], { seg: 6, radial: 8 }), { color: 0x6b3b22, surf: LEATHER });
  for (const z of [.027, -.027]) h.add(tube([V(.028, -.02, z * .3), V(.03, -.24, z * .2)], .004, { seg: 2, radial: 4 }), { color: 0xe2b04f, surf: GOLD });
  return { muzzle: h.point(.012, -.335), bone };
}
// Curved dagger with a venom-green core that glows along the blade.
function dagger(k, at, bone, venom = 0x8dff5a) {
  const h = held(k, at, bone);
  h.add(tube([V(0, -.07, 0), V(0, .07, 0)], .017, { seg: 3, radial: 8 }), { color: 0x2a1e30, surf: LEATHER });
  h.add(ellipsoid(.021, .025, .021, 8, 6), { m: M(V(0, -.09, 0)), color: 0x8a7fa8, surf: METAL });
  h.add(tube([V(-.058, .092, 0), V(0, .076, 0), V(.058, .094, 0)], [.008, .013, .008], { seg: 6, radial: 6 }), { color: 0x8a7fa8, surf: METAL });
  const s = new T.Shape();
  s.moveTo(-.022, .09); s.quadraticCurveTo(-.045, .27, .04, .44); s.quadraticCurveTo(.012, .27, .022, .09); s.lineTo(-.022, .09);
  h.add(extrude(s, .008, .003, 10), { color: 0xc9cdea, surf: METAL });
  for (const z of [.0068, -.0068]) h.add(tube([V(0, .11, z), V(-.008, .26, z), V(.022, .38, z)], .0045, { seg: 8, radial: 4 }), { color: venom, surf: GLOW });
  return { base: h.point(0, .12), tip: h.point(.04, .44), bone };
}
// Long-barrelled scoped rifle in bind axes; the laser module sits under
// the barrel and the scope on top once the arm brings it level.
function rifle(k, at, team) {
  const h = held(k, at, 'gripR', true), dark = 0x2a2f38;
  h.add(tube([V(.02, -.02, 0), V(.02, -.98, 0)], [.016, .012], { seg: 6, radial: 10 }), { color: dark, surf: METAL });
  h.add(tube([V(.02, -.97, 0), V(.02, -1.04, 0)], .02, { seg: 2, radial: 10 }), { color: dark, surf: METAL });
  h.add(tube([V(.02, .12, 0), V(.02, -.3, 0)], [.032, .034], { seg: 4, radial: 10 }), { color: 0x4a5240, surf: [.3, .5, 0, 0] });
  h.add(tube([V(.012, .1, 0), V(-.02, .24, 0), V(-.034, .37, 0)], [.03, .04, .047], { seg: 6, radial: 10, flat: .6, ref: V(1, 0, 0) }), { color: 0x5a4632, surf: LEATHER });
  h.add(tube([V(.068, -.04, 0), V(.068, -.34, 0)], [.021, .025], { seg: 4, radial: 12 }), { color: 0x1f232b, surf: METAL });
  h.add(ellipsoid(.006, .004, .019, 8, 6), { m: M(V(.068, -.347, 0), [0, 0, Math.PI / 2]), color: team.glow, surf: GLOW });
  h.add(tube([V(-.02, -.45, 0), V(-.02, -.56, 0)], .011, { seg: 2, radial: 8 }), { color: dark, surf: METAL });
  h.add(ellipsoid(.008, .006, .008, 8, 6), { m: M(V(-.02, -.566, 0)), color: team.glow, surf: GLOW });
  for (const z of [.012, -.012]) h.add(tube([V(.0, -.6, z), V(.002, -.88, z * 1.4)], .0045, { seg: 2, radial: 4 }), { color: dark, surf: METAL });
  return { muzzle: h.point(.02, -1.05), laser: h.point(-.02, -.57), bone: 'gripR' };
}

// Dragoon spear: leaf head, swept wing lugs and a team-coloured tassel.
function wingedSpear(k, at, team, metal = 0xe3ebf2, gold = 0xd9a441) {
  const h = held(k, at, 'gripR');
  h.add(tube([V(0, -.62, 0), V(0, 1.12, 0)], [.019, .017], { seg: 10, radial: 9 }), { color: 0x3a2a3a, surf: LEATHER });
  for (const y of [-.62, .42, 1.1]) h.add(torus(.022, .008, Math.PI * 2, 5, 14), { m: M(V(0, y, 0), [Math.PI / 2, 0, 0]), color: gold, surf: GOLD });
  const head = new T.Shape();
  head.moveTo(-.045, 1.14); head.quadraticCurveTo(-.065, 1.3, 0, 1.53); head.quadraticCurveTo(.065, 1.3, .045, 1.14); head.lineTo(-.045, 1.14);
  h.add(extrude(head, .012, .004, 10), { color: metal, surf: METAL });
  for (const s of [1, -1]) {
    const wing = new T.Shape();
    wing.moveTo(s * .02, 1.1); wing.quadraticCurveTo(s * .13, 1.11, s * .18, 1.23); wing.quadraticCurveTo(s * .1, 1.17, s * .02, 1.18); wing.lineTo(s * .02, 1.1);
    h.add(extrude(wing, .009, .003, 8), { color: gold, surf: GOLD });
  }
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * .012;
    h.add(tube([V(.01, 1.08, z), V(.08, 1.06, z * 1.5), V(.17, 1.03 - i * .01, z * 2)], [.009, .008, .003], { seg: 6, radial: 5, cap1: false }), { color: team.cloth, surf: CLOTH });
  }
  return { base: h.point(0, 1.12), tip: h.point(0, 1.53), bone: 'gripR' };
}
// Heavy repeating arbalest: steel prod, brass magazine and gears, a bolt.
function arbalest(k, at, { steel = 0x8d98a8, brass = 0xc8923a } = {}) {
  const h = held(k, at, 'gripR');
  h.add(tube([V(0, -.28, 0), V(0, .3, 0), V(0, .58, 0)], [.03, .034, .026], { seg: 8, radial: 10, flat: .7, ref: V(0, 1, 0) }), { color: 0x5b3a22, surf: LEATHER });
  h.add(tube([V(-.036, -.05, 0), V(-.036, .62, 0)], .012, { seg: 4, radial: 8 }), { color: steel, surf: METAL });
  h.add(tube([V(0, .52, -.36), V(-.02, .6, -.18), V(0, .62, 0), V(-.02, .6, .18), V(0, .52, .36)], [.014, .02, .024, .02, .014],
    { seg: 18, radial: 8, flat: .6, ref: V(0, 0, 1) }), { color: steel, surf: METAL });
  h.add(tube([V(0, .52, -.35), V(-.02, .4, 0), V(0, .52, .35)], .003, { seg: 10, radial: 4 }), { color: 0xe8e0c8, surf: CLOTH });
  h.add(ellipsoid(.05, .16, .036, 14, 8), { m: M(V(-.088, .22, 0)), color: brass, surf: GOLD });
  for (const z of [.042, -.042]) h.add(torus(.036, .01, Math.PI * 2, 6, 16), { m: M(V(0, .06, z)), color: brass, surf: GOLD });
  h.add(tube([V(0, .06, .05), V(.05, .02, .07), V(.075, -.02, .07)], .008, { seg: 4, radial: 5 }), { color: steel, surf: METAL });
  h.add(tube([V(-.052, .3, 0), V(-.052, .62, 0)], .007, { seg: 3, radial: 6 }), { color: 0x6b4a2a, surf: LEATHER });
  h.add(tube([V(-.052, .62, 0), V(-.052, .67, 0)], [.014, .001], { seg: 2, radial: 6, cap1: false }), { color: steel, surf: METAL });
  return { muzzle: h.point(-.052, .67), bone: 'gripR' };
}

// Headgear. Plumes and feathers hang on the hair chain so they sway.
function crestedHelm(k, metal, trim, team) {
  k.add(sculpt(ellipsoid(1, 1, 1, 26, 18), v => { v.z *= 1 - .14 * ss(-.2, -1, v.y); if (v.x > .55) v.x = .55 + (v.x - .55) * .6; }),
    { m: M(V(.005, 2.05, 0), [0, 0, 0], [.174, .192, .16]), color: metal, surf: METAL, bone: 'head' });
  k.add(ellipsoid(.022, .024, .105, 16, 6), { m: M(V(.142, 2.03, 0)), color: 0x0f121b, bone: 'head' });
  for (const s of [1, -1]) k.add(ellipsoid(.008, .008, .026, 8, 4), { m: M(V(.16, 2.033, s * .046)), color: team.glow, surf: GLOW, bone: 'head' });
  k.add(tube([V(.12, 2.07, -.12), V(.165, 2.072, 0), V(.12, 2.07, .12)], .012, { seg: 10, radial: 6 }), { color: trim, surf: GOLD, bone: 'head' });
  k.add(tube([V(.1, 2.2, 0), V(0, 2.275, 0), V(-.12, 2.245, 0), V(-.2, 2.13, 0)], [.02, .03, .026, .01], { seg: 14, radial: 8, flat: .3, ref: V(0, 1, 0) }), { color: trim, surf: GOLD, bone: 'head' });
  k.add(tube([V(-.05, 2.27, 0), V(-.19, 2.27, 0), V(-.3, 2.14, 0), V(-.33, 1.96, 0)], [.032, .042, .034, .008], { seg: 14, radial: 8, flat: .5, ref: V(0, 1, 0), cap1: false }),
    { color: team.cloth, surf: HAIR, skin: hairSkin });
  for (let i = 0; i < 3; i++) k.add(ellipsoid(.008, .006, .02, 6, 4), { m: M(V(.155, 1.97 - i * .022, 0)), color: 0x0f121b, bone: 'head' });
}
function dragoonHelm(k, metal, trim) {
  k.add(ellipsoid(.166, .18, .153, 24, 14, { theta: Math.PI * .58 }), { m: M(V(-.01, 2.06, 0), [0, 0, .72]), color: metal, surf: METAL, bone: 'head' });
  for (const s of [1, -1]) k.add(tube([V(.03, 2.13, s * .13), V(-.1, 2.21, s * .17), V(-.25, 2.26, s * .16), V(-.34, 2.2, s * .12)], [.03, .027, .017, .003],
    { seg: 14, radial: 7, flat: .3, ref: V(0, 1, 0), cap1: false }), { color: trim, surf: GOLD, bone: 'head' });
  k.add(tube([V(.1, 2.14, 0), V(.15, 2.21, 0), V(.12, 2.31, 0)], [.022, .015, .003], { seg: 8, radial: 7, cap1: false }), { color: trim, surf: GOLD, bone: 'head' });
}
function cavalierHat(k, team, felt = 0x1d1a2c) {
  k.add(lathe([[.133, 2.12], [.137, 2.2], [.121, 2.27], [.08, 2.31], [.002, 2.322]], 24, 1), { color: felt, surf: CLOTH, bone: 'head' });
  ring(k, .135, 2.135, 0xe2b04f, { depth: 1, tube: .012, bone: 'head' });
  k.add(sculpt(lathe([[.13, 2.124], [.3, 2.11], [.335, 2.128]], 30, 1), v => {
    const up = Math.max(0, -v.z / .3), r = Math.hypot(v.x, v.z);
    v.y += .1 * up * up * ss(.13, .32, r);
  }), { color: felt, surf: CLOTH, bone: 'head' });
  k.add(tube([V(-.04, 2.16, -.14), V(-.2, 2.29, -.17), V(-.37, 2.31, -.12), V(-.47, 2.24, -.07)], [.03, .046, .034, .004],
    { seg: 16, radial: 8, flat: .25, ref: V(0, 1, 0), cap1: false }), { color: team.cloth, surf: HAIR, skin: hairSkin });
}
function wizardHat(k, felt, trim) {
  k.add(lathe([[.122, 2.13], [.3, 2.112], [.325, 2.128]], 30, 1), { color: felt, surf: CLOTH, bone: 'head' });
  k.add(tube([V(-.01, 2.13, 0), V(-.02, 2.3, 0), V(-.07, 2.46, 0), V(-.17, 2.56, 0), V(-.27, 2.55, 0)], [.128, .094, .058, .028, .004],
    { seg: 20, radial: 16, cap0: false, cap1: false }), { color: felt, surf: CLOTH, bone: 'head' });
  ring(k, .124, 2.155, trim, { depth: 1, tube: .013, bone: 'head', x: -.01 });
  k.add(ellipsoid(.012, .03, .03, 6, 4), { m: M(V(.115, 2.165, 0)), color: 0xfff0a8, surf: GLOW, bone: 'head' });
}
function engineerCap(k, leather, brass) {
  k.add(ellipsoid(.16, .125, .15, 22, 10, { theta: Math.PI * .52 }), { m: M(V(-.006, 2.1, 0), [0, 0, .2]), color: leather, surf: LEATHER, bone: 'head' });
  k.add(ellipsoid(.075, .012, .11, 14, 4), { m: M(V(.135, 2.12, 0), [0, 0, -.22]), color: leather, surf: LEATHER, bone: 'head' });
  for (const s of [1, -1]) {
    k.add(torus(.03, .009, Math.PI * 2, 6, 16), { m: M(V(.115, 2.175, s * .046), [0, Math.PI / 2, 0]), color: brass, surf: GOLD, bone: 'head' });
    k.add(ellipsoid(.008, .026, .026, 8, 8), { m: M(V(.117, 2.175, s * .046)), color: 0xffc35a, surf: GLOW, bone: 'head' });
  }
  ring(k, .148, 2.165, 0x3a2a20, { depth: 1, tube: .01, bone: 'head' });
}
function halo(k, glow = 0xffe08a) {
  k.add(torus(.13, .011, Math.PI * 2, 6, 40), { m: M(V(-.07, 2.32, 0), [Math.PI / 2 + .35, 0, 0]), color: glow, surf: GLOW, bone: 'halo' });
  k.add(torus(.1, .004, Math.PI * 2, 4, 32), { m: M(V(-.07, 2.32, 0), [Math.PI / 2 + .35, 0, 0]), color: 0xffffff, surf: GLOW, bone: 'halo' });
}
function runeRings(k, glow) {
  for (const [i, r] of [[0, .44], [1, .36]]) {
    k.add(torus(r, .007, Math.PI * 2, 4, 56), { m: M(V(0, i ? 1.55 : 1.2, 0), [Math.PI / 2, 0, 0]), color: glow, surf: GLOW, bone: 'rune' + i });
    for (let g = 0; g < 8; g++) {
      const a = g / 8 * Math.PI * 2;
      k.add(ellipsoid(.012, .026, .004, 6, 4), { m: M(V(Math.cos(a) * r, i ? 1.55 : 1.2, Math.sin(a) * r), [0, -a, g % 2 ? .4 : -.4]), color: glow, surf: GLOW, bone: 'rune' + i });
    }
  }
}

// Recipe helpers: a cloth panel from the belt, wide sleeves, a jacket shell.
const legSkin = p => { const leg = ss(.02, .14, Math.abs(p.z)) * ss(1.08, .7, p.y) * .6; return [['hips', 1 - leg], [p.z > 0 ? 'thighR' : 'thighL', leg]]; };
function panel(k, color, { front = 1, top = 1.08, length = .42, width = .2, x = .13 } = {}) {
  k.add(sheet((u, v) => V(front * (x + .03 * v), top - v * length, (u - .5) * (width - .05 * v))), { color, surf: sway(top - .04, top - length, .7), skin: legSkin });
}
function sleeves(k, color, trim, { w = 1, flare = .085 } = {}) {
  for (const s of [1, -1]) {
    const z = s * .21 * w, n = R(s);
    k.add(tube([V(.008, 1.36, z), V(.012, 1.2, z), V(.02, 1.1, z)], [.05, .07, flare], { seg: 6, radial: 14, cap1: false }), { color, surf: wave(CLOTH, .2), bone: 'fore' + n });
    k.add(torus(flare, .008, Math.PI * 2, 5, 20), { m: M(V(.02, 1.1, z), [Math.PI / 2, 0, 0]), color: trim, surf: GOLD, bone: 'fore' + n });
  }
}
function jacket(k, color, { w = 1, top = 1.78, surf = CLOTH, shade = null } = {}) {
  k.add(lathe([[.165 * w, 1.29], [.172 * w, 1.36], [.18 * w, 1.44], [.198 * w, 1.53], [.206 * w, 1.62], [.182 * w, 1.71], [.112, top]], 24, .76),
    { color, surf, shade, skin: along(p => p.y, ['hips', 1.2, 'spine', 1.43, 'chest'], .06) });
}
const gold = 0xe2b04f;

export const RECIPES = {
  swd: { chains: [...CAPE_CHAIN, ...SCARF_CHAIN], style: 'blade', acrobat: true, build(k, at, t, look) {
    const o = { skin: 0xf3c9a8, hair: 0x1f2a4a, eye: t.glow, suit: t.deep, legs: 0x26304f, boots: 0x2b2230, gloves: 0x2b2230 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 5, back: 'spiky' });
    const metal = look.metal ?? 0xa9b7ca, crimson = look.cloak ?? 0xc4223a;
    cuirass(k, metal, gold, { abs: 3, alt: 0x22356b });
    pauldrons(k, metal, gold, { layers: 2 });
    belt(k, 0x3b2a22, gold, { sash: t.cloth });
    bracers(k, metal, { surf: METAL, len: .18 });
    greaves(k, metal, gold);
    cape(k, crimson);
    scarf(k, crimson, { tails: 1, reach: .44 });
    return { trail: sword(k, at, t, { metal: look.blade ?? 0xdbe4ee }) };
  } },
  arc: { chains: [...CAPE_CHAIN], style: 'bow', build(k, at, t, look) {
    const o = { skin: 0xf0c4a0, hair: 0x8a4a2a, eye: t.glow, suit: 0x6e4b2f, legs: 0x3d4630, boots: 0x4a3324, gloves: 0x4a3324, sleeve: 0x2e5a3c };
    figure(k, o); face(k, o); hair(k, o, { bangs: 3 });
    const cloak = look.cloak ?? 0x1f9d68;
    jacket(k, 0x6e4b2f, { surf: LEATHER });
    hood(k, cloak, { lining: 0x0e4f3a });
    cape(k, cloak, { top: 1.6, length: .84, width: .42, flare: .16 });
    belt(k, 0x4a3324, gold, { sash: t.cloth });
    bracers(k, 0x5a3b26);
    quiver(k, 0x6b4428, 0xd9443f, t);
    return { bow: bow(k, at) };
  } },
  tnk: { w: 1.16, chains: [...HAIR_CHAIN], style: 'heavy', heavy: true, build(k, at, t, look) {
    const w = 1.16, o = { w, bulk: 1.22, skin: 0xe8bc98, hair: 0x2a2a2a, eye: t.glow, suit: t.deep, legs: 0x343a4a, boots: 0x3b3f4c, gloves: 0x3b3f4c };
    figure(k, o);
    const metal = look.metal ?? 0x93a2b7, trim = look.trim ?? 0xe0aa45;
    cuirass(k, metal, trim, { w, abs: 2, bulge: 1.18 });
    pauldrons(k, metal, trim, { size: 1.35, layers: 3, w });
    tassets(k, metal, trim, { w, low: .86 });
    panel(k, t.cloth, { x: .15, width: .22, length: .46 });
    belt(k, 0x3b2a22, trim, { w });
    bracers(k, metal, { w, surf: METAL, len: .22 });
    greaves(k, metal, trim, { w, b: 1.22 });
    crestedHelm(k, metal, trim, t);
    towerShield(k, t, trim);
    return { trail: warhammer(k, at, { metal, gold: trim }) };
  } },
  char_healer: { w: .92, chains: [...HAIR_CHAIN, ...CAPE_CHAIN, ['halo', 'head', -.07, .46, 0]], style: 'staff', caster: true, build(k, at, t, look) {
    const w = .92, o = { w, bulk: .9, skin: 0xf6d2b5, hair: 0xf2e0ae, eye: t.glow, suit: 0xf4efe2, legs: 0xe9e2cf, boots: 0xd9c9a0, sleeve: 0xf4efe2 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 5, back: 'long' });
    const robeC = look.cloak ?? 0xf6f2e6, trim = 0xe5b84f;
    jacket(k, robeC, { w });
    robe(k, robeC, { top: 1.3, hem: .05, flare: .37 });
    ring(k, .358, .085, trim, { depth: .84, bone: 'hips', tube: .013 });
    ring(k, .2 * w, 1.53, trim, { depth: .76 });
    cape(k, 0xf3e7c4, { top: 1.72, length: .92, width: .34, flare: .26 });
    for (const s of [1, -1]) k.add(tube([V(.09, 1.77, s * .07), V(.15, 1.45, s * .085), V(.2, 1.02, s * .09), V(.21, .62, s * .09)], .024,
      { seg: 14, radial: 6, flat: .22, ref: V(0, 0, 1) }), { color: t.cloth, surf: p => wave(CLOTH, ss(1.1, .6, p.y) * .6),
      skin: along(p => p.y, ['hips', 1.2, 'spine', 1.43, 'chest'], .06) });
    sleeves(k, robeC, trim, { w });
    belt(k, trim, 0xffffff, { w });
    halo(k);
    return { orb: holyStaff(k, at, t) };
  } },
  due: { chains: [...HAIR_CHAIN], style: 'pistols', build(k, at, t, look) {
    const coat = look.cloak ?? 0x2b3170;
    const o = { skin: 0xeec19d, hair: 0x3a2418, eye: t.glow, suit: 0xf0ece2, legs: 0x2e2622, boots: 0x261a15, bootTop: .55, gloves: 0x3a2a20, sleeve: coat, ribbon: t.cloth };
    figure(k, o); face(k, o); hair(k, o, { bangs: 4, back: 'tail' });
    jacket(k, coat);
    robe(k, coat, { top: 1.3, hem: .5, flare: .3, open: .5, sway: .7 });
    ring(k, .19, 1.75, coat, { depth: .8, tube: .03 });
    k.add(ellipsoid(.04, .06, .05, 10, 8), { m: M(V(.12, 1.68, 0)), color: 0xf6f3ea, surf: CLOTH, bone: 'chest' });
    for (let i = 0; i < 4; i++) k.add(ellipsoid(.011, .011, .011, 6, 4), { m: M(V(.152, 1.6 - i * .085, .03)), color: gold, surf: GOLD, bone: i > 1 ? 'spine' : 'chest' });
    belt(k, 0x3a2418, gold, { sash: t.cloth });
    bracers(k, coat, { surf: CLOTH, len: .12 });
    cavalierHat(k, t);
    return { muzzles: [pistol(k, at, 'gripR'), pistol(k, at, 'gripL')] };
  } },
  asn: { w: .92, chains: [...SCARF_CHAIN], style: 'daggers', acrobat: true, build(k, at, t, look) {
    const w = .92, o = { w, bulk: .92, skin: 0xe9bf9c, hair: 0x2a1c35, eye: t.glow, suit: 0x2c1a3d, legs: 0x2a1838, boots: 0x1d1426, gloves: 0x1d1426 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 3, sides: false });
    const cowl = look.cloak ?? 0x3e2257;
    jacket(k, 0x34204a, { w });
    hood(k, cowl, { mask: 0x231530, mantle: false });
    scarf(k, 0x7d2a6e, { tails: 2, reach: .64 });
    pauldrons(k, 0x4a4560, 0x8a7fa8, { size: .8, layers: 1, w });
    belt(k, 0x231530, 0x8a7fa8, { w, sash: t.cloth });
    bracers(k, 0x231530, { w });
    panel(k, cowl, { x: .12, width: .16, length: .4 });
    panel(k, cowl, { front: -1, x: .12, width: .17, length: .46 });
    return { trails: [dagger(k, at, 'gripR'), dagger(k, at, 'gripL')] };
  } },
  snp: { chains: [...CAPE_CHAIN], style: 'rifle', build(k, at, t, look) {
    const o = { skin: 0xe8bd98, hair: 0x5a4a3a, eye: t.glow, suit: 0x4b4a3a, legs: 0x3b3f33, boots: 0x2e2a24, gloves: 0x2e2a24, sleeve: 0x4f5a3d };
    figure(k, o); face(k, o); hair(k, o, { bangs: 2 });
    const mantle = look.cloak ?? 0x55703d;
    jacket(k, 0x5b5a48, { surf: LEATHER });
    for (const [x, y, z] of [[.13, 1.5, .07], [.13, 1.5, -.07], [.125, 1.14, .1], [.125, 1.14, -.1]]) {
      k.add(ellipsoid(.03, .04, .035, 10, 6), { m: M(V(x, y, z)), color: 0x3f3e30, surf: LEATHER, bone: y > 1.3 ? 'chest' : 'hips' });
    }
    hood(k, 0x3f5530, { peak: false });
    cape(k, mantle, { top: 1.7, length: .94, width: .42, flare: .26, tattered: true });
    belt(k, 0x2e2a24, 0x9a9a8a, { sash: t.cloth });
    bracers(k, 0x2e2a24);
    return { rifle: rifle(k, at, t) };
  } },
  mag: { w: .95, chains: [...HAIR_CHAIN, ['rune0', 'hips', 0, .12, 0], ['rune1', 'hips', 0, .47, 0]], style: 'staff', caster: true, build(k, at, t, look) {
    const w = .95, o = { w, skin: 0xf1cdb0, hair: 0xd8d4ee, eye: t.glow, suit: 0x2a1850, legs: 0x2a1850, boots: 0x2a1d33, sleeve: 0x5b2fa0 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 4, back: 'long' });
    const robeC = look.cloak ?? 0x5b2fa0, trim = 0xe8b74e;
    jacket(k, robeC, { w });
    robe(k, robeC, { top: 1.3, hem: .05, flare: .38 });
    ring(k, .37, .075, trim, { depth: .84, bone: 'hips', tube: .013 });
    ring(k, .2 * w, 1.53, trim, { depth: .76 });
    k.add(lathe([[.09, 1.74], [.13, 1.84], [.155, 1.92]], 24, .9), { color: robeC, surf: CLOTH, bone: 'chest' });
    sleeves(k, robeC, trim, { w, flare: .095 });
    belt(k, trim, 0xffffff, { w, sash: t.cloth });
    wizardHat(k, robeC, trim);
    runeRings(k, 0xc98bff);
    return { orb: crystalStaff(k, at, t) };
  } },
  spr: { w: 1.02, chains: [...CAPE_CHAIN], style: 'spear', acrobat: true, build(k, at, t, look) {
    const w = 1.02, o = { w, skin: 0xeec5a2, hair: 0x5a2f22, eye: t.glow, suit: 0x1d4f55, legs: 0x2a3a3e, boots: 0x3a2a24, gloves: 0x3a2a24 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 3, cap: false });
    const metal = look.metal ?? 0xc99a45, trim = 0xf0d27a;
    cuirass(k, metal, trim, { w, abs: 4, alt: 0xa97a35 });
    pauldrons(k, metal, trim, { layers: 3, size: 1.05, w });
    tassets(k, metal, trim, { w, low: .84 });
    belt(k, 0x1d6f72, trim, { w, sash: t.cloth });
    bracers(k, metal, { w, surf: METAL });
    greaves(k, metal, trim, { w });
    dragoonHelm(k, metal, trim);
    cape(k, 0x1d6f72, { top: 1.7, length: .9, width: .34, flare: .2 });
    return { trail: wingedSpear(k, at, t) };
  } },
  xbow: { chains: [], style: 'arbalest', build(k, at, t, look) {
    const o = { skin: 0xe8bb94, hair: 0x6a3b22, eye: t.glow, suit: 0xa35a2c, legs: 0x4a3a2e, boots: 0x33251d, gloves: 0x3a2a20, sleeve: 0x8f4d26 };
    figure(k, o); face(k, o); hair(k, o, { bangs: 3, cap: false });
    jacket(k, 0xa35a2c, { shade: (p, c) => Math.floor(p.y * 30) % 2 ? c.multiplyScalar(.84) : c });
    pauldrons(k, 0xc8923a, 0xf0d27a, { size: .9, layers: 1 });
    panel(k, 0x5a3a24, { x: .13, width: .24, length: .5 });
    belt(k, 0x3a2a20, 0xc8923a, { sash: t.cloth });
    k.add(tube([V(-.06, 1.1, -.17), V(-.08, .92, -.19)], [.04, .044], { seg: 3, radial: 10 }), { color: 0x5a3a24, surf: LEATHER, bone: 'hips' });
    bracers(k, 0x3a2a20);
    engineerCap(k, 0x5a3a24, 0xc8923a);
    return { muzzle: arbalest(k, at) };
  } },
};

// Grand Raid citadel halves share the rig: a domed core with an ember
// heart, or a turret with a long cannon on its right arm.
function colossus(k, at, t, part) {
  const alloy = 0x4b4964, ember = 0xff5a2f, trim = 0xd67b34, w = 1.6;
  k.add(lathe([[.1, .95], [.3, 1.02], [.36, 1.2], [.34, 1.45], [.42, 1.62], [.44, 1.78], [.3, 1.92], [.12, 1.98]], 26, .82), { color: alloy, surf: METAL,
    skin: along(p => p.y, ['hips', 1.2, 'spine', 1.45, 'chest'], .08) });
  ring(k, .43, 1.62, trim, { depth: .82, tube: .03 });
  for (const s of [1, -1]) {
    const n = R(s), z = s * .2 * w;
    k.add(tube([V(0, 1.06, s * .18), V(.03, .58, s * .2), V(0, .12, s * .2)], [.14, .11, .12], { seg: 10, radial: 14 }), { color: 0x2b2a3a, surf: METAL,
      skin: along(p => p.y, ['foot' + n, .15, 'shin' + n, .58, 'thigh' + n], .07) });
    k.add(ellipsoid(.2, .08, .15, 16, 8), { m: M(V(.07, .07, s * .2)), color: alloy, surf: METAL, bone: 'foot' + n });
    k.add(ellipsoid(.17, .13, .17, 18, 10, { theta: Math.PI * .6 }), { m: M(V(0, 1.84, z), [s * .45, 0, 0]), color: trim, surf: GOLD, skin: () => [['arm' + n, .8], ['collar' + n, .2]] });
    k.add(tube([V(0, 1.78, z), V(.02, 1.42, z + s * .02), V(.04, 1.1, z + s * .02)], [.1, .085, .09], { seg: 10, radial: 14 }), { color: alloy, surf: METAL,
      skin: along(p => p.y, ['hand' + n, 1.15, 'fore' + n, 1.43, 'arm' + n], .06) });
  }
  if (part === 'core') {
    k.add(ellipsoid(.22, .2, .21, 22, 14), { m: M(V(0, 2.08, 0)), color: alloy, surf: METAL, bone: 'head' });
    k.add(ellipsoid(.03, .035, .13, 10, 6), { m: M(V(.2, 2.08, 0)), color: ember, surf: GLOW, bone: 'head' });
    k.add(ellipsoid(.12, .16, .08, 18, 12), { m: M(V(.3, 1.5, 0)), color: ember, surf: GLOW, bone: 'chest' });
    for (const s of [1, -1]) k.add(tube([V(-.05, 2.2, s * .12), V(-.12, 2.38, s * .2), V(-.24, 2.46, s * .18)], [.05, .03, .004], { seg: 8, radial: 8, cap1: false }), { color: trim, surf: GOLD, bone: 'head' });
    return { trail: { base: V(0, -.05, 0), tip: V(.12, -.12, 0), bone: 'gripR' } };
  }
  k.add(ellipsoid(.2, .14, .2, 20, 12), { m: M(V(0, 2.02, 0)), color: 0x2b2a3a, surf: METAL, bone: 'head' });
  k.add(ellipsoid(.035, .03, .15, 10, 6), { m: M(V(.19, 2.04, 0)), color: ember, surf: GLOW, bone: 'head' });
  k.add(tube([V(.02, 1.12, .33), V(.02, .5, .33)], [.09, .07], { seg: 6, radial: 16 }), { color: 0x2b2a3a, surf: METAL, bone: 'handR' });
  k.add(torus(.075, .02, Math.PI * 2, 6, 18), { m: M(V(.02, .52, .33), [Math.PI / 2, 0, 0]), color: ember, surf: GLOW, bone: 'handR' });
  return { muzzle: { muzzle: V(.015, -.6, 0), bone: 'gripR' } };
}
const PARTS = { core: { w: 1.6, style: 'heavy', heavy: true, build: (k, at, t) => colossus(k, at, t, 'core') },
  turret: { w: 1.6, style: 'cannon', heavy: true, build: (k, at, t) => colossus(k, at, t, 'turret') } };

// Store cosmetics apply to the player's side only, as before.
const LOOKS = {
  ronin: { metal: 0x4b3da3, cloak: 0x2a1f5c, blade: 0xb9a8ff, cloth: 0xa058e2, glow: 0xff8cf0 },
  royal: { metal: 0xf2c35a, trim: 0xfff0b0, cloth: 0x7b3fd1, glow: 0xffe28a },
  starlit: { cloak: 0x6b4fd6, cloth: 0xa058e2, glow: 0xffa1ed },
};
const keep = x => { x.userData.keep = true; return x; };
const disc = keep(new T.CircleGeometry(.5, 28).rotateX(-Math.PI / 2));
const ringGeo = keep(new T.RingGeometry(.5, .6, 44).rotateX(-Math.PI / 2));
const shadowMat = keep(new T.MeshBasicMaterial({ color: 0x0a0c20, transparent: true, opacity: .45, depthWrite: false }));

// One skinned mesh per fighter plus an outline hull and three additive
// afterimages that share its skeleton. Anchors ride the bones so trails,
// muzzles and the bowstring follow every pose.
export function makeHero(scene, f, skinId) {
  const recipe = f.part ? PARTS[f.part] : RECIPES[f.hero] || RECIPES.swd;
  const look = (!f.side && LOOKS[skinId]) || {};
  const team = { ...TEAM[f.side ? 1 : 0], ...(look.cloth ? { cloth: look.cloth, glow: look.glow, trail: look.glow } : {}) };
  const rig = skeleton(recipe.w ?? 1, recipe.chains ?? []);
  const kit = new Kit(rig.index), a = recipe.build(kit, rig.at, team, look) || {};
  const geometry = kit.build(), root = new T.Group();
  root.add(rig.bones[0]);
  root.updateMatrixWorld(true);
  const skel = new T.Skeleton(rig.bones), material = heroMaterial(team.rim);
  const skinned = mat => { const m = new T.SkinnedMesh(geometry, mat); m.frustumCulled = false; m.bind(skel, new T.Matrix4()); return m; };
  const mesh = skinned(material), outline = skinned(OUTLINE);
  const ghosts = ghostMaterials(team.trail).map(mat => { const g = skinned(mat); g.bindMode = T.DetachedBindMode; g.visible = false; return g; });
  scene.add(root, mesh, outline, ...ghosts);
  const shade = new T.Mesh(disc, shadowMat), ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: team.ring, transparent: true,
    opacity: .5, depthWrite: false, blending: T.AdditiveBlending }));
  shade.scale.set(f.part ? 2.6 : 1.45, 1, f.part ? 1.5 : .95);
  ring.scale.copy(shade.scale);
  shade.position.y = .02; ring.position.y = .024;
  root.add(shade, ring);
  const bones = Object.fromEntries(rig.bones.map(b => [b.name, b]));
  const anchor = (bone, p) => { const o = new T.Object3D(); o.position.copy(p); bones[bone].add(o); return o; };
  const out = { root, mesh, outline, ghosts, bones, skeleton: skel, recipe, team, material, shade, ring, side: f.side,
    rest: Object.fromEntries(rig.bones.map(b => [b.name, b.position.clone()])),
    trails: (a.trails || (a.trail ? [a.trail] : [])).map(t => ({ base: anchor(t.bone, t.base), tip: anchor(t.bone, t.tip) })),
    muzzles: [...(a.muzzles || []), a.muzzle, a.rifle, a.orb && { muzzle: a.orb.orb, bone: a.orb.bone }, a.bow && { muzzle: a.bow.front, bone: a.bow.bone }]
      .filter(Boolean).map(m => anchor(m.bone, m.muzzle)),
    chest: anchor('chest', V(.05, .1, 0)), head: anchor('head', V(.03, .2, 0)) };
  if (a.bow) {
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3));
    out.string = new T.Line(g, new T.LineBasicMaterial({ color: 0xf6eedb }));
    out.string.frustumCulled = false;
    scene.add(out.string);
    out.bow = { top: anchor('gripL', a.bow.top), bottom: anchor('gripL', a.bow.bottom), rest: anchor('gripL', a.bow.rest) };
  }
  if (a.rifle) out.laser = anchor('gripR', a.rifle.laser);
  return out;
}
