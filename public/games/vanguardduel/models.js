import * as T from 'three';

// Arena backdrops: authored in primitives and baked by surface, so a
// 300-block courtyard costs a handful of draws. Heroes live in heroes3d.js.
const shapes = {
  box: new T.BoxGeometry(), round: new T.CylinderGeometry(.5, .5, 1, 8),
  flare: new T.CylinderGeometry(.5, .33, 1, 7), cone: new T.ConeGeometry(.5, 1, 7),
  gem: new T.OctahedronGeometry(.5), ball: new T.IcosahedronGeometry(.5, 0),
  ring: new T.RingGeometry(.48, .5, 64).rotateX(-Math.PI / 2),
};
for (const [id, geometry] of Object.entries(shapes)) {
  if (geometry.index) shapes[id] = geometry.toNonIndexed();
}
const material = (metalness, roughness) => new T.MeshStandardMaterial({ metalness, roughness, vertexColors: true, flatShading: true });
const surfaces = {
  steel: material(.67, .31), hide: material(.08, .63), cloth: material(.02, .94), stone: material(.09, .85),
  light: new T.MeshBasicMaterial({ vertexColors: true }),
};
for (const m of Object.values(surfaces)) m.userData.keep = true;
function build(parent, base, paint) {
  const parts = {}, mat = new T.Matrix4(), color = new T.Color(), point = new T.Vector3();
  function piece(shape, tint, x, y, z, w, h, d, rz = 0, surface = base, ry = 0) {
    mat.makeRotationFromEuler(new T.Euler(0, ry, rz)).scale(new T.Vector3(w, h, d)).setPosition(x, y, z);
    color.set(tint);
    const { xyz, rgb } = parts[surface] ??= { xyz: [], rgb: [] };
    const pos = shapes[shape].attributes.position;
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(mat);
      xyz.push(point.x, point.y, point.z);
      rgb.push(color.r, color.g, color.b);
    }
  }
  paint(piece, (...args) => piece('box', ...args));
  for (const [key, { xyz, rgb }] of Object.entries(parts)) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    geo.computeVertexNormals();
    parent.add(new T.Mesh(geo, surfaces[key]));
  }
}

// Teardown between battles: geometry, per-hero materials and bone textures.
export function clearScene(scene) {
  const skeletons = new Set();
  scene.traverse(obj => {
    if (obj.geometry && !obj.geometry.userData.keep) obj.geometry.dispose();
    for (const m of [].concat(obj.material || [])) if (!m.userData.keep) m.dispose();
    if (obj.skeleton) skeletons.add(obj.skeleton);
  });
  for (const s of skeletons) s.dispose();
  scene.clear();
}
const gold = 0xffbe57, black = 0x111729;
function docks(scene) {
  scene.fog = new T.Fog(0x6f9eb1, 10, 34);
  scene.add(new T.HemisphereLight(0xc3eaff, 0x546783, 1.65));
  const moon = new T.DirectionalLight(0xd7fcff, 3.4), glow = new T.DirectionalLight(0xffb979, 2);
  moon.position.set(5, 8, -6); glow.position.set(-6, 2, 7);
  scene.add(moon, glow);
  build(scene, 'hide', (p, box) => {
    box(0x265e7d, 0, -.67, -5, 68, .3, 46, 0, 'steel');
    for (let i = -45; i <= 45; i++) {
      box(i % 2 ? 0x4a4855 : 0x605867, i * .53, -.12, 0, .51, .24, 7.4, 0, 'steel');
      box(0x97d4ec, i * .53 + .22, .002, (i * 11 % 7) * .46, .02, .002, .82);
      box(0xa0d0e0, i * .52, -.51, -6 - Math.abs(i * 7 % 12), .8, .03, .09, 0, 'light');
    }
    for (let i = -6; i <= 6; i++) {
      const x = i * 3.75;
      p('round', 0x3e2932, x, .18, -3.34, .52, 2.4, .52);
      for (const y of [.82, .98, 1.16]) p('round', 0xcea579, x, y, -3.34, .56, .1, .56);
      if (!(i % 2)) {
        box(0xffba48, x, 1.68, -3.3, .41, .56, .41, 0, 'light');
        p('cone', 0x1a2d4b, x, 2.12, -3.3, .84, .37, .82);
      }
      for (const s of [-1, 1]) box(0xa5947c, x + s * .92, .66, -3.3, 1.94, .08, .08, -.21 * s);
    }
    for (const s of [-1, 1]) {
      // Faceted hulls, triangular storm sails and pennants.
      const x = s * 6;
      p('flare', 0x3c303a, x, .75, -10, 8, 2.45, 2.7);
      box(0x725648, x, 4.3, -10, .26, 9.6, .26);
      for (const side of [-1, 1]) p('cone', side === s ? 0x2b526c : 0xadc2bc, x + side * 1.42, 4.8, -10, 3.25, 5.37, .24, side * .36, 'cloth');
      box(0xbc4752, x + .86, 8.7, -10, 1.81, .52, .1, -.03, 'cloth');
      for (let i = 0; i < 8; i++) p('cone', 0x244161, s * (2 + 4 * i), 2, -17, 12, 6 + i % 3 * 3, 8);
    }
  });
}

function sanctum(scene) {
  scene.fog = new T.Fog(0xe8c191, 11, 29);
  scene.add(new T.HemisphereLight(0xfff4e2, 0x836c81, 1.6));
  const goldLight = new T.DirectionalLight(0xffdfaf, 3.1), light = new T.DirectionalLight(0xa3c3ff, 2.1);
  goldLight.position.set(-2, 8, 5); light.position.set(-4, 2, -7);
  scene.add(goldLight, light);
  build(scene, 'stone', (p, box) => {
    box(0x968376, 0, -.16, 0, 58, .26, 22);
    for (let i = -15; i < 16; i++) for (let j = -5; j < 6; j++) {
      box((i + j) % 2 ? 0xa69992 : 0x8a8091, i * 1.48, -.04, j * 1.48, 1.45, .08, 1.45);
    }
    box(0x8f1d35, 0, .008, 0, 4.45, .01, 16, 0, 'cloth');
    for (const w of [3.2, 3.6]) p('ring', gold, 0, .018, 0, w, 1, w, 0, 'light');
    for (let j = 0; j < 8; j++) box(0xb6a184, 0, j * .22, -4.3 - j * .63, 28, .26, .7);
    box(0x272943, 0, 5, -12, 65, 13, 1.1);
    for (const s of [-1, 1]) {
      box(gold, s * 2, .018, 0, .08, .01, 15, 0, 'light');
      for (let i = 0; i < 5; i++) {
        const x = (3.6 + i * 4.7) * s;
        p('round', 0xddd1bd, x, 4.6, -5.77, 1.25, 9, 1.25);
        for (const y of [.5, 1.1, 6.8, 7.4]) p('round', gold, x, y, -5.77, 1.58, .42, 1.58, 0, 'steel');
        box(0x9e1a42, x, 5.3, -5.15, 1.69, 4.52, .12, 0, 'cloth');
        p('gem', gold, x, 4.4, -5.06, .81, 1.46, .12, 0, 'light');
        p('gem', 0x78f1ed, x + 2 * s, 4.53, -11.3, 2.64, 6.44, .31, 0, 'light');
      }
      p('cone', gold, 1.55 * s, 2.12, -8.21, .89, 4, .86, 0, 'steel');
    }
    p('gem', 0xffde84, 0, 4.22, -10, 4.8, 6.7, .56, 0, 'light');
    p('gem', 0xf1a24c, 0, 4.22, -9.75, 3.7, 5.6, .34, 0, 'light');
    p('gem', 0xfff8ce, 0, 4.22, -9.5, 2.4, 4, .26, 0, 'light');
  });
}

export function makeArena(scene, name) {
  if (name === 'Rain-Slicked Docks') return docks(scene);
  if (name === 'Imperial Sanctum') return sanctum(scene);
  const forge = name === 'Ashen Foundry';
  const eclipse = name === 'Eclipse Courtyard';
  const brick = forge ? 0x513436 : eclipse ? 0x312354 : 0x667797;
  const floor = forge ? [0x583936, 0x493137, 0x49333b] : eclipse ? [0x4b3767, 0x473155, 0x322344] : [0x8793af, 0x7686a1, 0x8690a3];
  const trim = forge ? 0xa65434 : 0x93a6c4;
  const light = forge ? 0xff6216 : eclipse ? 0xe988ff : 0xffca62;
  const haze = forge ? 0xd8562a : eclipse ? 0x7952b3 : 0xffc58b;
  scene.add(new T.HemisphereLight(forge ? 0xffced6 : 0xe0eaff, 0x83717f, 1.73));
  const key = new T.DirectionalLight(0xffecd6, 2.75), rim = new T.DirectionalLight(forge ? 0xff592f : 0xffc584, 3.5);
  key.position.set(-6, 9, 5);
  rim.position.set(2, 6, -7);
  scene.add(key, rim);
  scene.fog = new T.Fog(haze, 12, 38);
  build(scene, 'stone', (p, box) => {
    // Flagstones over an inset ring with compass points.
    box(forge ? light : 0x404b68, 0, -.24, 0, 60, .36, 22, 0, forge ? 'light' : 'stone');
    for (let i = -12; i <= 12; i++) for (let j = -4; j < 7; j++) {
      box(floor[Math.abs(i + j * 2) % 3], i * 1.91 + (j % 2) * .48, -.15, j * 1.49, 1.88, .3, 1.46);
    }
    for (const w of [4.8, 5.3, 12]) p('ring', forge ? light : gold, 0, .012, 0, w, 1, w, 0, 'light');
    for (let i = 0; i < 24; i++) {
      const a = i / 12 * Math.PI;
      box(gold, Math.sin(a) * 2.86, .012, Math.cos(a) * 2.86, .08, .008, i % 3 ? .17 : .32, 0, 'light', a);
    }
    for (const s of [-1, 1]) {
      box(0xf2b657, s * .29, .014, 0, .26, .01, 1.8, 0, 'light', s * -.39);
      for (let i = 0; i < 7; i++) {
        const x = s * (1.19 + i * 2.4);
        box(brick, x, .42, -4.45, 2.36, .95, 1.1);
        box(trim, x, 1, -4.45, 2.39, .18, 1.22);
        box(brick, x, 1.31, -4.46, 1.12, .57, .92);
        box(trim, x, 1.62, -4.46, 1.18, .11, 1);
      }
      for (const n of [0, 1, 2]) {
        const x = (4.5 + n * 6) * s;
        const h = 5 + n * .4;
        if (forge) {
          box(0x312338, x, 3.3, -7, 2.35, 7.3, 2);
          box(0x6c3b38, x, 7, -7, 2.9, .4, 2.55);
          for (const j of [-1, 0, 1]) box(light, x + j * .5, 3.3, -5.97, .22, 4.6, .1, 0, 'light');
          box(0x402133, x - 2 * s, 5.1, -6.6, .58, 4.5, 1, -.76 * s);
        } else {
          p('round', brick, x, h * .5, -7.8, 3.5, h, 3.5);
          for (const y of [h - .46, h, 2.2]) p('round', trim, x, y, -7.8, 3.88, .23, 3.88);
          p('cone', 0x364878, x, h + 1.45, -7.8, 3.93, 3, 3.93);
          p('gem', gold, x, h + 3.04, -7.8, .35, .76, .35);
          const color = s === -1 ? 0x255cbc : 0xbd293b;
          box(color, x, h - 1.35, -5.99, 1.23, 2.26, .08, 0, 'cloth');
          box(gold, x, h - .29, -5.9, 1.53, .12, .14, 0, 'steel');
          for (const a of [-1, 1]) box(gold, x + a * .15, h - 1.26, -5.9, .12, 1.04, .06, -.34 * a, 'light');
          p('gem', gold, x, h - 1.13, -5.87, .21, .56, .04, 0, 'light');
        }
      }
      for (let i = 0; i < 10; i++) {
        const x = (1.1 + i * 2.2) * s, h = 4 + ((i * 9 + s * 2 + 4) % 7);
        box(brick, x, h / 2, -15 - i % 3, 2.1, h, 2.2);
        if (!forge) p('cone', 0x44486d, x, h + 1.65, -15 - i % 3, 2.7, 3.5, 2.6);
        for (let j = 0; j < 3; j++) box(light, x + (j - 1) * .44, h - 1.35, -13.86 - i % 3, .14, .71, .05, 0, 'light');
      }
      for (const x of [s * 1.08, s * 8.85]) {
        p('round', black, x, .88, -3.25, .47, 1.74, .47);
        p('flare', gold, x, 1.6, -3.25, .8, .39, .8, 0, 'steel');
        p('gem', 0xff7521, x, 2.01, -3.25, .7, 1.27, .67, -.2, 'light');
        p('gem', 0xffffb1, x, 1.94, -3.03, .47, .76, .47, .05, 'light');
      }
    }
  });
}
