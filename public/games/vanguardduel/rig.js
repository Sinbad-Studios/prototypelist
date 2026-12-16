import * as T from 'three';

// v5 character kit. Every hero is one skinned mesh built from smooth
// procedural surfaces (lathe, tube, extrude, sculpted spheres), drawn with
// a cel ramp, a rim light, a specular band for metal and an inverted-hull
// outline. Per-vertex `surface` = (specular, rim, glow, cloth wave).

export const SKIN = [.06, .75, 0, 0], CLOTH = [0, .45, 0, 0], METAL = [1, .65, 0, 0], GOLD = [.9, .7, .05, 0];
export const LEATHER = [.18, .35, 0, 0], HAIR = [.55, .6, 0, 0], GLOW = [0, 0, 1, 0], GEM = [.8, .4, .55, 0];
export const wave = (s, w) => [s[0], s[1], s[2], w];

const shared = { uTime: { value: 0 } };
export const setShaderTime = t => { shared.uTime.value = t; };

// Cel ramp lookup u = N·L × 0.5 + 0.5: shadow, mid and lit bands with soft shoulders.
const ramp = (() => {
  const n = 64, data = new Uint8Array(n), s = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n;
    data[i] = Math.round(255 * (.42 + .3 * s(.4, .47, u) + .28 * s(.6, .66, u)));
  }
  const tex = new T.DataTexture(data, n, 1, T.RedFormat);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const VERTEX_HEAD = `#include <common>
attribute vec4 surface;
varying vec4 vSurface;
uniform float uTime;`;
// Cloth ripples along its normal; the weight grows toward the hem.
const WAVE = `#include <begin_vertex>
vSurface = surface;
if (surface.w > 0.0) {
  float ph = uTime * 2.7 + position.y * 4.2 + position.z * 2.6;
  transformed += normal * surface.w * (sin(ph) * .028 + sin(ph * 2.3 + 1.7) * .011);
}`;
const FRAGMENT_HEAD = `#include <common>
varying vec4 vSurface;
uniform vec3 uRim;
uniform float uFlash, uPulse;`;
const SHADE = `vec3 viewDir = normalize(vViewPosition);
float facing = clamp(dot(normal, viewDir), 0., 1.);
float rim = smoothstep(.55, .9, 1. - facing);
float lit = 1.;
#if NUM_DIR_LIGHTS > 0
  lit = clamp(dot(normal, directionalLights[0].direction) * .5 + .5, 0., 1.);
  vec3 halfDir = normalize(directionalLights[0].direction + viewDir);
  outgoingLight += directionalLights[0].color * smoothstep(.86, .93, dot(normal, halfDir)) * vSurface.x * .2;
#endif
outgoingLight += uRim * rim * vSurface.y * (.3 + .7 * lit);
outgoingLight += diffuseColor.rgb * vSurface.z * (1.5 + uPulse);
outgoingLight *= gl_FrontFacing ? 1. : .62;
outgoingLight = mix(outgoingLight, vec3(1., .97, .9), uFlash);`;

export function heroMaterial(rim) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side: T.DoubleSide });
  m.userData.uniforms = { uRim: { value: new T.Color(rim) }, uFlash: { value: 0 }, uPulse: { value: 0 } };
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, m.userData.uniforms, shared);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', VERTEX_HEAD).replace('#include <begin_vertex>', WAVE);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', FRAGMENT_HEAD)
      .replace('#include <opaque_fragment>', SHADE + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'vd-hero-v5';
  return m;
}
// Inverted hull, tinted from the vertex colour. Glowing parts get none.
function outlineMaterial() {
  const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide });
  m.color.setRGB(.17, .15, .22);
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared, { uOutline: { value: .0165 } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', VERTEX_HEAD + '\nuniform float uOutline;')
      .replace('#include <begin_vertex>', WAVE + '\ntransformed += normal * uOutline * (1. - step(.5, surface.z));');
  };
  m.customProgramCacheKey = () => 'vd-outline-v5';
  return m;
}
export const OUTLINE = outlineMaterial();
OUTLINE.userData.keep = true;
export const ghostMaterials = team => [.2, .12, .06].map(opacity => {
  return new T.MeshBasicMaterial({ color: team, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false });
});

// ---------------------------------------------------------------------------
// Geometry helpers. Everything is authored in bind-pose model space: feet on
// y = 0, facing +x, the near (right) side on +z.
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export { step as smoothstep };
export function M(pos = V(), rot = [0, 0, 0], scale = 1) {
  const s = typeof scale === 'number' ? V(scale, scale, scale) : V(...scale);
  return new T.Matrix4().compose(pos, new T.Quaternion().setFromEuler(new T.Euler(...rot, 'XYZ')), s);
}

// Tapered tube with rounded caps along a Catmull-Rom spline. `radius` is a
// number, a list sampled along the length, or a function of t. `flat`
// squashes the section (ribbons for hair, scarves and bow limbs); `ref`
// orients the flat side.
export function tube(points, radius, { seg = 14, radial = 10, flat = 1, ref = V(0, 0, 1), cap0 = true, cap1 = true, twist = 0 } = {}) {
  const curve = new T.CatmullRomCurve3(points, false, 'centripetal');
  const R = typeof radius === 'function' ? radius : Array.isArray(radius)
    ? t => { const f = t * (radius.length - 1), i = Math.min(radius.length - 2, Math.floor(f)); return radius[i] + (radius[i + 1] - radius[i]) * (f - i); }
    : () => radius;
  const pos = [], nor = [], idx = [];
  const ring = (c, tan, r, n0, along = 0, t = 0) => {
    let b = V().crossVectors(tan, ref);
    if (b.lengthSq() < 1e-6) b = V().crossVectors(tan, V(1, 0, 0));
    b.normalize();
    const n = V().crossVectors(b, tan).normalize();
    const a = twist * t;
    const nb = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
    const bb = b.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, -Math.sin(a));
    for (let j = 0; j <= radial; j++) {
      const th = j / radial * Math.PI * 2, cx = Math.cos(th), sy = Math.sin(th);
      const d = nb.clone().multiplyScalar(cx).addScaledVector(bb, sy * flat);
      pos.push(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r);
      const nn = nb.clone().multiplyScalar(cx * flat).addScaledVector(bb, sy).normalize();
      nn.multiplyScalar(Math.sqrt(Math.max(0, 1 - n0 * n0))).addScaledVector(tan, n0);
      nor.push(nn.x, nn.y, nn.z);
    }
  };
  const rings = [];
  const capSteps = 4;
  const t0 = curve.getTangentAt(0), t1 = curve.getTangentAt(1);
  if (cap0 && R(0) > 1e-4) for (let k = capSteps; k >= 1; k--) {
    const a = k / capSteps * Math.PI / 2;
    rings.push({ c: curve.getPointAt(0).addScaledVector(t0, -R(0) * Math.sin(a) * .9), tan: t0, r: R(0) * Math.cos(a), n0: -Math.sin(a), t: 0 });
  }
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    rings.push({ c: curve.getPointAt(t), tan: curve.getTangentAt(t), r: R(t), n0: 0, t });
  }
  if (cap1 && R(1) > 1e-4) for (let k = 1; k <= capSteps; k++) {
    const a = k / capSteps * Math.PI / 2;
    rings.push({ c: curve.getPointAt(1).addScaledVector(t1, R(1) * Math.sin(a) * .9), tan: t1, r: R(1) * Math.cos(a), n0: Math.sin(a), t: 1 });
  }
  for (const r of rings) ring(r.c, r.tan, Math.max(r.r, 1e-5), r.n0, 0, r.t);
  const w = radial + 1;
  // (∂θ × ∂s) points outward, so (a, a+1, b) winds counter-clockwise outside.
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * w + j, b = a + w;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

export function ellipsoid(rx, ry, rz, w = 18, h = 12, opts = {}) {
  const g = new T.SphereGeometry(1, w, h, opts.phi0 ?? 0, opts.phi ?? Math.PI * 2, opts.theta0 ?? 0, opts.theta ?? Math.PI);
  g.scale(rx, ry, rz);
  return g;
}
// Rotational profile [[radius, y], ...] around +y; `depth` squashes front-back.
export function lathe(profile, seg = 18, depth = 1, phi0 = 0, phi = Math.PI * 2) {
  const g = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), seg, phi0, phi);
  g.scale(depth, 1, 1);
  return g;
}
export function torus(R, r, arc = Math.PI * 2, radial = 8, tubular = 28) {
  return new T.TorusGeometry(R, r, radial, tubular, arc);
}
// Flat outline extruded to `depth`, centred on z, with creased normals so
// bevels shade smoothly while edges stay crisp.
export function extrude(outline, depth, bevel = .006, curve = 6) {
  const shape = outline instanceof T.Shape ? outline : new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)));
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return creased(g, .6);
}
// Average face normals per position within `angle` radians (non-indexed).
export function creased(g, angle = .6) {
  if (g.index) g = g.toNonIndexed();
  const pos = g.attributes.position, n = pos.count, faces = [], keyed = new Map();
  const a = V(), b = V(), c = V();
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    const f = V().subVectors(c, b).cross(V().subVectors(a, b)).normalize();
    faces.push(f);
    for (let k = 0; k < 3; k++) {
      const key = `${pos.getX(i + k).toFixed(4)},${pos.getY(i + k).toFixed(4)},${pos.getZ(i + k).toFixed(4)}`;
      (keyed.get(key) || keyed.set(key, []).get(key)).push(i / 3);
    }
  }
  const out = new Float32Array(n * 3), cos = Math.cos(angle);
  for (let i = 0; i < n; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    const own = faces[Math.floor(i / 3)], sum = V();
    for (const f of keyed.get(key)) if (faces[f].dot(own) >= cos) sum.add(faces[f]);
    sum.normalize();
    out.set([sum.x, sum.y, sum.z], i * 3);
  }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
  return g;
}
// Move vertices with fn(v) then rebuild smooth normals (seams averaged).
export function sculpt(g, fn) {
  const pos = g.attributes.position, v = V();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); fn(v); pos.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const nor = g.attributes.normal, keyed = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`;
    (keyed.get(key) || keyed.set(key, []).get(key)).push(i);
  }
  for (const list of keyed.values()) if (list.length > 1) {
    const s = V();
    for (const i of list) s.x += nor.getX(i), s.y += nor.getY(i), s.z += nor.getZ(i);
    s.normalize();
    for (const i of list) nor.setXYZ(i, s.x, s.y, s.z);
  }
  return g;
}

// Hand weight from bone to bone across each edge of key(p): along(key,
// ['thighR', .6, 'shinR'], soft). Stops increase in key order.
export function along(key, stops, soft = .05) {
  return p => {
    const v = key(p);
    for (let i = 1; i < stops.length; i += 2) {
      const e = stops[i];
      if (v < e - soft) return [[stops[i - 1], 1]];
      if (v <= e + soft) { const t = step(e - soft, e + soft, v); return [[stops[i - 1], 1 - t], [stops[i + 1], t]]; }
    }
    return [[stops.at(-1), 1]];
  };
}

// Accumulates parts into one skinned geometry.
export class Kit {
  constructor(index) { this.index = index; this.P = []; this.N = []; this.C = []; this.S = []; this.SI = []; this.SW = []; this.I = []; this.n = 0; }
  add(geo, { m = null, color = 0xffffff, surf = CLOTH, bone = 'chest', skin = null, shade = null } = {}) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const pos = geo.attributes.position, nor = geo.attributes.normal;
    const nm = m && new T.Matrix3().getNormalMatrix(m);
    const base = this.n, c = new T.Color(color), tmp = new T.Color(), p = V(), q = V();
    for (let k = 0; k < pos.count; k++) {
      p.fromBufferAttribute(pos, k); if (m) p.applyMatrix4(m);
      q.fromBufferAttribute(nor, k); if (nm) q.applyMatrix3(nm).normalize();
      this.P.push(p.x, p.y, p.z); this.N.push(q.x, q.y, q.z);
      const col = shade ? shade(p, tmp.copy(c)) : c;
      this.C.push(col.r, col.g, col.b);
      const s = typeof surf === 'function' ? surf(p) : surf;
      this.S.push(s[0], s[1], s[2], s[3] || 0);
      const w = (skin ? skin(p) : [[bone, 1]]).filter(([, x]) => x > 1e-3).slice(0, 4);
      const total = w.reduce((t, [, x]) => t + x, 0) || 1;
      for (let j = 0; j < 4; j++) {
        this.SI.push(w[j] ? this.index[w[j][0]] ?? this.index.chest : 0);
        this.SW.push(w[j] ? w[j][1] / total : 0);
      }
      this.n++;
    }
    const flip = m && m.determinant() < 0;
    const count = geo.index ? geo.index.count : pos.count, at = i => geo.index ? geo.index.getX(i) : i;
    for (let k = 0; k < count; k += 3) {
      const a = at(k), b = at(k + 1), d = at(k + 2);
      if (flip) this.I.push(base + a, base + d, base + b); else this.I.push(base + a, base + b, base + d);
    }
    geo.dispose();
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3));
    g.setAttribute('surface', new T.Float32BufferAttribute(this.S, 4));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.SI, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.SW, 4));
    g.setIndex(this.n > 65535 ? new T.Uint32BufferAttribute(this.I, 1) : new T.Uint16BufferAttribute(this.I, 1));
    g.computeBoundingSphere();
    return g;
  }
}

// Bind-pose skeleton. Joint heights give a 6.5-head heroic figure about
// 2.25 units tall; `w` widens the frame (Tank) or narrows it (Assassin).
export function skeleton(w = 1, extra = []) {
  const bones = [], index = {}, at = {};
  const bone = (name, parent, x, y, z) => {
    const b = new T.Bone();
    b.name = name;
    b.position.set(x, y, z);
    if (parent) bones[index[parent]].add(b);
    index[name] = bones.length;
    bones.push(b);
    at[name] = (parent ? at[parent].clone() : V()).add(V(x, y, z));
    return b;
  };
  bone('hips', null, 0, 1.08, 0);
  bone('spine', 'hips', 0, .16, 0);
  bone('chest', 'spine', 0, .26, 0);
  bone('neck', 'chest', 0, .26, 0);
  bone('head', 'neck', 0, .1, 0);
  for (const [s, k] of [[1, 'R'], [-1, 'L']]) {
    bone('collar' + k, 'chest', 0, .2, s * .07 * w);
    bone('arm' + k, 'collar' + k, 0, .01, s * .13 * w);
    bone('fore' + k, 'arm' + k, 0, -.31, s * .01);
    bone('hand' + k, 'fore' + k, 0, -.28, 0);
    bone('grip' + k, 'hand' + k, .005, -.06, 0);
    bone('thigh' + k, 'hips', 0, -.05, s * .1 * w);
    bone('shin' + k, 'thigh' + k, .015, -.47, 0);
    bone('foot' + k, 'shin' + k, -.015, -.46, 0);
  }
  for (const [name, parent, x, y, z] of extra) bone(name, parent, x, y, z);
  return { bones, index, at };
}
