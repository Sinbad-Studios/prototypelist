import * as T from 'three';

// Author in primitives, bake rigid pieces by surface. A 300-block backdrop
// then costs a handful of draws. Only the articulated joints remain dynamic.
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
const shadow = new T.MeshBasicMaterial({ color: 0x0a0c20, transparent: true, opacity: .47, depthWrite: false });
const disc = new T.CircleGeometry(.5, 20).rotateX(-Math.PI / 2);

function joint(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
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

export function clearScene(scene) {
  scene.traverse(obj => { if (obj.geometry && obj.geometry !== disc) obj.geometry.dispose(); });
  scene.clear();
}

const gold = 0xffbe57, edge = 0xe5f0fa, silver = 0x93acc5, black = 0x111729, leather = 0x6b3429;

function insignia(parent, id, team, glow) {
  build(parent, 'steel', (piece, box) => {
    if (id === 'arc') {
      for (const s of [-1, 1]) {
        box(gold, .08, s * .32, 0, .09, .66, .09, s * .38);
        box(leather, -.12, s * .66, 0, .08, .3, .08, s * .7, 'hide');
        box(edge, -.23, s * .37, 0, .017, .76, .02, 0, 'cloth');
      }
    } else if (id === 'mag' || id === 'spr') {
      box(leather, 0, .12, 0, .085, 2.1, .085, 0, 'hide');
      box(gold, 0, 1.03, 0, .15, .18, .15);
      if (id === 'mag') {
        piece('gem', glow, 0, 1.34, 0, .39, .58, .4, 0, 'light');
        for (const s of [-1, 1]) box(gold, .22 * s, 1.24, 0, .07, .49, .08, -.46 * s);
      } else {
        piece('gem', edge, 0, 1.46, 0, .37, .87, .28);
        box(team, -.17, .92, 0, .47, .15, .06, .35, 'cloth');
      }
    } else if (id === 'tnk') {
      box(leather, 0, .2, 0, .12, 1.1, .12, 0, 'hide');
      box(silver, 0, .68, 0, .66, .41, .38);
      box(gold, 0, .68, 0, .19, .53, .45);
    } else if (id === 'due' || id === 'xbow' || id === 'snp') {
      const w = id === 'snp' ? 1.32 : id === 'xbow' ? .86 : .52;
      box(leather, -.08, .05, 0, .4, .19, .2, 0, 'hide');
      box(id === 'due' ? gold : silver, w * .48, .16, 0, w, .145, .17);
      box(gold, w - .05, .16, 0, .11, .21, .21);
      if (id === 'xbow') for (const s of [-1, 1]) box(gold, .44, .17, .26 * s, .08, .13, .66, 0, 'steel', s * -.46);
      if (id === 'snp') box(black, .23, .31, 0, .57, .15, .14);
    } else {
      const size = id === 'asn' ? .63 : 1.1;
      box(gold, 0, .22, 0, .51, .09, .17);
      box(edge, 0, .22 + size * .39, 0, .165, size * .78, .11);
      box(silver, -.056, .22 + size * .39, .065, .065, size * .78, .024);
      piece('cone', edge, 0, size + .12, 0, .2, .28, .12);
      box(gold, 0, -.15, 0, .14, .18, .14);
    }
  });
}

export function makeFighter(scene, f, skin) {
  if (f.part) return colossus(scene, f.part);
  const id = f.hero, tank = id === 'tnk', cloak = ['arc', 'mag', 'asn', 'snp'].includes(id);
  const team = f.side ? 0xdd3145 : skin ? 0xa058e2 : 0x1674d8;
  const glow = f.side ? 0xff8551 : skin ? 0xffa1ed : 0x78faff;
  const trim = f.side ? 0x672238 : 0x153b7c;
  const plate = skin === 'ronin' ? 0x4b3da3 : skin ? 0xffc055 : f.side ? 0x956a7e : 0x7b9dc5;
  const coat = ({ arc: 0x268d75, asn: 0x4f265d, snp: 0x486437, mag: 0x7036b4, xbow: 0xa34e29 })[id] || team;
  const root = joint(scene), body = joint(root, 0, .83), head = joint(body, 0, 1.07);
  const arm = joint(body, 0, .66, .36), hand = joint(arm, .48, -.27, 0);
  const rear = joint(body, .08, .68, -.35), legs = [], dir = f.side ? -1 : 1;
  root.scale.x = dir;
  const shade = new T.Mesh(disc, shadow);
  shade.scale.set(1.72, 1, .99);
  shade.position.y = .025;
  root.add(shade);
  build(body, 'steel', (p, box) => {
    // Split tabard, belt, gorget and cape.
    p('flare', cloak ? coat : plate, 0, .37, 0, tank ? .97 : .78, .77, tank ? 1.12 : .86, 0, cloak ? 'cloth' : 'steel');
    p('flare', trim, -.02, -.06, 0, .84, .35, .86, Math.PI, 'cloth');
    box(leather, 0, .08, 0, .7, .16, .7, 0, 'hide');
    box(gold, .27, .07, .34, .2, .18, .11);
    box(team, .09, -.15, .35, .31, .34, .06, 0, 'cloth');
    box(gold, .09, -.3, .36, .32, .047, .08);
    box(team, -.46, .17, 0, .16, 1.28, .86, -.34, 'cloth');
    box(trim, -.61, -.28, 0, .18, .53, .9, -.34, 'cloth');
    p('round', team, 0, .79, 0, .92, .23, .95, 0, 'cloth');
    box(gold, .39, .76, .12, .12, .18, .23, .1);
    if (id === 'mag') p('flare', coat, 0, -.24, 0, 1.01, .97, .93, Math.PI, 'cloth');
    if (id === 'arc') for (let i = 0; i < 3; i++) box(gold, -.52 - i * .09, .78, -.13, .04, .99, .04, .4 + i * .07);
  });
  build(head, 'steel', (p, box) => {
    const w = tank ? .86 : .72;
    p('ball', cloak ? coat : plate, 0, .17, 0, w * 1.31, .99, w * 1.34, 0, cloak ? 'cloth' : 'steel');
    box(black, .23, .105, 0, .43, .45, w * .9, 0, 'hide');
    box(glow, .34, .166, 0, .26, .06, w * .93, .04, 'light');
    box(cloak ? trim : silver, .29, -.038, 0, .37, .24, w * .91, .07, cloak ? 'cloth' : 'steel');
    box(gold, .27, .29, 0, .51, .087, w, -.08);
    if (skin === 'ronin') {
      for (let j = 0; j < 3; j++) box(glow, -.18, .08 + j * .14, .36, .52, .035, .1, -.28, 'light');
    } else if (skin === 'royal') {
      for (const x of [-.3, 0, .3]) p('gem', gold, x, .65, 0, .32, .61, .23);
    } else if (skin === 'starlit') {
      for (const s of [-1, 1]) p('gem', glow, -.08, .51, .28 * s, .21, .74, .22, .72, 'light');
    }
    if (!cloak) {
      for (let j = 0; j < 3; j++) box(black, .45, -.018, -.19 + j * .19, .08, .18, .05, 0, 'hide');
    }
    if (id === 'swd' || id === 'spr') {
      p('gem', gold, 0, .58, 0, .23, .32, .25);
      p('ball', id === 'swd' ? 0xf33f34 : team, -.22, .79, 0, .72, .45, .29, .25, 'cloth');
      p('cone', id === 'swd' ? 0xb41e35 : trim, -.61, .59, 0, .36, .69, .25, 2.37, 'cloth');
    } else if (tank) {
      for (const s of [-1, 1]) p('cone', gold, 0, .51, s * .37, .23, .59, .19, .22);
      box(gold, -.11, .16, .36, .115, .64, .18);
    } else if (id === 'due') {
      p('flare', black, -.03, .51, 0, 1.22, .35, 1.09, 0, 'cloth');
      box(gold, .01, .46, .47, .89, .065, .1);
      p('gem', glow, -.37, .8, 0, .21, .56, .21, .39, 'light');
    } else if (id === 'mag') {
      p('cone', coat, -.15, .67, 0, .89, 1, .86, .34, 'cloth');
      p('round', gold, .03, .39, 0, 1.09, .09, 1.09);
    } else if (id === 'snp') {
      for (let i = -3; i <= 3; i++) p('cone', i % 2 ? 0x597731 : 0x364b35, -.3, .31, i * .12, .23, .8, .23, .9, 'cloth');
    } else if (cloak) {
      p('cone', coat, -.26, .35, 0, .61, .73, .6, 1.21, 'cloth');
    } else box(leather, 0, .46, 0, .88, .14, .93, 0, 'hide');
  });
  for (const s of [-1, 1]) {
    const leg = joint(root, s * -.2, .83, s * .18);
    legs.push(leg);
    build(leg, 'hide', (p, box) => {
      box(black, 0, -.31, 0, .31, .65, .28);
      box(cloak ? leather : plate, .01, -.55, 0, .34, .36, .32, .02, cloak ? 'hide' : 'steel');
      box(black, .095, -.72, 0, .48, .19, .38);
      box(gold, .02, -.45, 0, .35, .062, .33, 0, 'steel');
    });
    const limb = s === 1 ? arm : rear;
    build(limb, 'steel', (p, box) => {
      box(leather, .13, -.19, 0, .24, .52, .24, .61, 'hide');
      box(plate, .35, -.32, 0, .4, .25, .26, .27);
      p('ball', black, .49, -.27, 0, .35, .37, .36, 0, 'hide');
      p('flare', tank ? edge : plate, 0, 0, 0, tank ? .64 : .52, .39, .54, Math.PI);
      p('round', gold, 0, -.16, 0, tank ? .68 : .54, .083, .56);
      if (s === 1 && tank) {
        box(gold, .43, -.36, .27, .81, 1.35, .18, -.11);
        box(team, .43, -.36, .38, .68, 1.2, .11, -.11, 'cloth');
        p('gem', gold, .46, -.31, .5, .55, .91, .22);
        p('gem', glow, .46, -.31, .57, .25, .54, .14, 0, 'light');
      }
    });
  }
  const prop = tank ? joint(rear, .54, -.24, 0) : hand;
  insignia(prop, id, team, glow);
  if (id === 'due' || id === 'asn') insignia(joint(rear, .54, -.26, 0), id, team, glow);
  return { root, head, arm, hand: prop, rear, body, legs, dir, glow, shade };
}

// A single walking citadel, with two independently animated HP zones. The
// overlapping skirts join across the two lanes. Either half can fall first.
function colossus(scene, part) {
  const core = part === 'core';
  const root = joint(scene), body = joint(root, 0, .83), head = joint(body, 0, 1.49);
  const arm = joint(body, .64, .77, .45), hand = joint(arm), rear = joint(body, 0, .72, -.47), legs = [];
  const shade = new T.Mesh(disc, shadow);
  shade.scale.set(2.65, 1, 1.52);
  shade.position.y = .028;
  root.add(shade);
  const alloy = 0x42405b, ember = 0xff512f, trim = 0xd67b34;
  build(body, 'steel', (p, box) => {
    box(black, core ? -.37 : .45, .03, 0, 2.14, .54, 1.1);
    box(trim, core ? -.37 : .45, .17, .57, 2.15, .09, .08);
    p('flare', alloy, 0, .58, 0, core ? 1.85 : 1.28, 1.32, 1.46);
    p('round', trim, 0, 1.25, 0, core ? 1.98 : 1.52, .18, 1.57);
    for (const s of [-1, 1]) {
      p('gem', trim, s * .54, .6, .55, .5, 1.07, .46);
      p('gem', ember, s * .54, .63, .71, .22, .69, .14, 0, 'light');
    }
    if (core) {
      p('gem', gold, 0, .61, .78, .94, 1.18, .49);
      p('gem', ember, 0, .64, .98, .61, .89, .33, 0, 'light');
      p('gem', 0xffed8b, 0, .66, 1.13, .22, .53, .15, 0, 'light');
    }
  });
  build(head, 'steel', (p, box) => {
    if (core) {
      p('ball', alloy, 0, .24, 0, 1.55, 1.16, 1.55);
      box(black, .47, .1, 0, .61, .42, 1.03);
      box(ember, .61, .17, 0, .45, .13, 1.1, 0, 'light');
      box(gold, .36, .38, .1, .91, .15, 1.24);
      for (const s of [-1, 1]) p('cone', gold, -.21, .68, .41 * s, .45, .94, .34, .42);
    } else {
      p('ball', black, 0, .18, 0, 1.43, .89, 1.2);
      for (const s of [-1, 1]) {
        p('gem', trim, .19, .36, s * .36, 1.67, .71, .41, .21);
        p('gem', ember, .61, .45, s * .36, 1.09, .27, .48, .21, 'light');
      }
      p('gem', 0xffb63b, 0, .84, 0, .35, .71, .32, 0, 'light');
    }
  });
  for (const s of [-1, 1]) {
    const leg = joint(root, .36 * s, .8, .27 * s);
    legs.push(leg);
    build(leg, 'steel', (p, box) => {
      box(black, 0, -.24, 0, .48, .76, .5);
      box(alloy, .06, -.56, 0, .7, .57, .76);
      box(trim, .09, -.55, 0, .74, .12, .8);
    });
  }
  if (core) build(hand, 'steel', (p, box) => {
    p('ball', trim, .21, .17, 0, .9, .96, .89);
    box(alloy, .4, -.41, 0, .67, .91, .76);
    box(ember, .42, -.32, 0, .71, .12, .83, 0, 'light');
  });
  return { root, head, arm, hand, rear, body, legs, shade };
}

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
