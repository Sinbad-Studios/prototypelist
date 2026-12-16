import * as T from 'three';

// v5 combat effects in the 3D scene: soft additive particles (trails,
// sparks, muzzle flashes, channel motes), glowing weapon ribbons sampled
// from the blade, and projectiles that fly on the exact clip timing.
const N = 900;
const POINT_VS = `attribute float size; attribute float alpha; attribute vec3 tint; varying float vA; varying vec3 vC;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * 340. / -mv.z; gl_Position = projectionMatrix * mv; vA = alpha; vC = tint; }`;
const POINT_FS = `varying float vA; varying vec3 vC;
void main() { vec2 d = gl_PointCoord - .5; float r = dot(d, d) * 4.; if (r > 1.) discard; float core = exp(-r * 3.2);
  gl_FragColor = vec4(vC * (.55 + core * 1.25), vA * (1. - r) * (.45 + core)); }`;

class Particles {
  constructor(scene) {
    const g = new T.BufferGeometry();
    this.pos = new Float32Array(N * 3); this.tint = new Float32Array(N * 3); this.size = new Float32Array(N); this.alpha = new Float32Array(N);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('tint', new T.BufferAttribute(this.tint, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('size', new T.BufferAttribute(this.size, 1).setUsage(T.DynamicDrawUsage));
    g.setAttribute('alpha', new T.BufferAttribute(this.alpha, 1).setUsage(T.DynamicDrawUsage));
    this.points = new T.Points(g, new T.ShaderMaterial({ vertexShader: POINT_VS, fragmentShader: POINT_FS, transparent: true,
      depthWrite: false, blending: T.AdditiveBlending }));
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.live = Array.from({ length: N }, () => ({ life: 0 }));
    this.next = 0;
  }
  emit(at, color, { n = 1, speed = 1, life = .4, size = .07, up = 0, spread = 1, gravity = 0, drag = 2.5, vel = null } = {}) {
    const c = new T.Color(color);
    for (let i = 0; i < n; i++) {
      const p = this.live[this.next];
      this.next = (this.next + 1) % N;
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), s = speed * (.35 + Math.random() * .65);
      p.x = at.x; p.y = at.y; p.z = at.z;
      p.vx = Math.sin(b) * Math.cos(a) * s * spread + (vel?.x || 0); p.vy = Math.cos(b) * s * spread + up + (vel?.y || 0); p.vz = Math.sin(b) * Math.sin(a) * s * spread + (vel?.z || 0);
      p.life = p.max = life * (.6 + Math.random() * .4); p.size = size * (.7 + Math.random() * .6); p.r = c.r; p.g = c.g; p.b = c.b;
      p.gravity = gravity; p.drag = drag;
    }
  }
  update(dt) {
    for (let i = 0; i < N; i++) {
      const p = this.live[i];
      if (p.life > 0) {
        p.life -= dt;
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k; p.vy = p.vy * k - p.gravity * dt; p.vz *= k;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      }
      const on = p.life > 0, f = on ? p.life / p.max : 0;
      this.pos.set(on ? [p.x, p.y, p.z] : [0, -99, 0], i * 3);
      if (on) this.tint.set([p.r, p.g, p.b], i * 3);
      this.size[i] = on ? p.size * (.4 + .6 * f) : 0;
      this.alpha[i] = on ? f : 0;
    }
    for (const key of ['position', 'tint', 'size', 'alpha']) this.points.geometry.attributes[key].needsUpdate = true;
  }
}

// Glowing arc ribbon between the blade's base and tip, fading with age.
const M = 20;
const RIB_VS = `attribute float alpha; varying float vA; void main() { vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const RIB_FS = `uniform vec3 uColor; varying float vA; void main() { gl_FragColor = vec4(uColor * 1.7, vA); }`;
export class Ribbon {
  constructor(scene, color) {
    const g = new T.BufferGeometry(), idx = [];
    this.pos = new Float32Array(M * 6); this.a = new Float32Array(M * 2); this.samples = [];
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('alpha', new T.BufferAttribute(this.a, 1).setUsage(T.DynamicDrawUsage));
    for (let i = 0; i < M - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uColor: { value: new T.Color(color) } }, vertexShader: RIB_VS, fragmentShader: RIB_FS,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  push(base, tip, time) {
    const last = this.samples[0];
    if (last && last.time === time) return;
    this.samples.unshift({ b: base.clone(), t: tip.clone(), time });
    if (this.samples.length > M) this.samples.pop();
  }
  update(time, life = .18) {
    this.samples = this.samples.filter(s => time - s.time <= life);
    const n = this.samples.length;
    for (let i = 0; i < M; i++) {
      const s = this.samples[Math.min(i, n - 1)], k = s && i < n ? Math.max(0, 1 - (time - s.time) / life) * (1 - i / M) : 0;
      if (s) { this.pos.set([s.b.x, s.b.y, s.b.z], i * 6); this.pos.set([s.t.x, s.t.y, s.t.z], i * 6 + 3); }
      this.a[i * 2] = k * .12; this.a[i * 2 + 1] = k * .95;
    }
    this.mesh.visible = n > 1;
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.alpha.needsUpdate = true;
  }
}

// Projectiles: lofted arrows, flat bolts and bullets, homing orbs.
const glow = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false });
const sheet = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
const ease = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
function arrowGeometry(len = .9, head = .024) {
  const parts = [new T.CylinderGeometry(.008, .008, len, 6).rotateZ(Math.PI / 2),
    new T.ConeGeometry(head, .1, 8).rotateZ(-Math.PI / 2).translate(len / 2 + .04, 0, 0)];
  for (let i = 0; i < 3; i++) parts.push(new T.PlaneGeometry(.14, .035).translate(-len / 2 + .07, .02, 0).rotateX(i * Math.PI * 2 / 3));
  return parts;
}
export function projectileMesh(kind, color) {
  if (kind === 'arrow' || kind === 'bolt') {
    const g = new T.Group(), wood = new T.MeshToonMaterial({ color: kind === 'bolt' ? 0x6b4a2a : 0xd8c39a }), steel = new T.MeshToonMaterial({ color: 0xdfe6ee });
    const feather = new T.MeshToonMaterial({ color: kind === 'bolt' ? 0x9aa3b0 : 0xd9443f, side: T.DoubleSide });
    arrowGeometry(kind === 'bolt' ? .55 : .9, kind === 'bolt' ? .03 : .024).forEach((p, i) => g.add(new T.Mesh(p, i === 0 ? wood : i === 1 ? steel : feather)));
    g.add(new T.Mesh(new T.SphereGeometry(.05, 10, 8).scale(3, 1, 1), glow(color, .45)));
    return g;
  }
  const big = kind === 'orb' || kind === 'shell', g = new T.Group();
  g.add(new T.Mesh(new T.SphereGeometry(big ? .085 : .03, 14, 10).scale(big ? 1 : 4.5, 1, 1), glow(0xffffff)));
  g.add(new T.Mesh(new T.SphereGeometry(big ? .16 : .055, 14, 10).scale(big ? 1 : 3.5, 1, 1), glow(color, .55)));
  return g;
}

const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
const beamGeo = new T.CylinderGeometry(.006, .006, 1, 6, 1, true).translate(0, .5, 0);
beamGeo.userData.keep = true;
export class Fx3D {
  constructor(scene) { this.scene = scene; this.particles = new Particles(scene); this.shots = []; this.lasers = new Map(); this.timedFx = []; }
  // A shot flies from → to over dur scene seconds (already `elapsed` in;
  // a negative elapsed waits that long before it appears), lofted by `arc`,
  // shedding glowing trail particles as it goes. v9: `spiral` adds a helix
  // of particles round the path, `big` a larger glowing head.
  shoot({ kind, from, to, dur, elapsed = 0, arc = 0, color, trail = color, spiral = null, big = 1 }) {
    const mesh = projectileMesh(kind, color);
    mesh.scale.setScalar(big);
    this.scene.add(mesh);
    const s = { kind, mesh, from: from.clone(), to: to.clone(), t: elapsed, dur: Math.max(.04, dur), arc, trail, spiral, big, last: from.clone() };
    this.shots.push(s);
    this.place(s);
    return s;
  }
  // v9 signature effects: meshes that grow and fade over `life` scene
  // seconds, so slow motion and the hit-stop hold them too.
  timed(mesh, life, update) {
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    const f = { mesh, life, age: 0, update };
    this.timedFx.push(f);
    update(0, mesh);
    return f;
  }
  // Expanding ring: flat on the ground, or upright facing the camera.
  ring(at, color, { radius = 1.6, life = .5, width = .12, upright = false, delay = 0 } = {}) {
    const m = new T.Mesh(new T.RingGeometry(1 - width, 1, 56), sheet(color, .9));
    m.position.copy(at);
    if (!upright) m.rotation.x = -Math.PI / 2;
    return this.timed(m, life + delay, (k, mesh) => {
      const t = Math.max(0, (k * (life + delay) - delay) / life);
      mesh.visible = k * (life + delay) >= delay;
      const r = .15 + radius * ease(t);
      mesh.scale.set(r, r, r);
      mesh.material.opacity = .9 * (1 - t);
    });
  }
  // A vertical pillar of light, opening then thinning out.
  beam(at, color, { height = 7, radius = .55, life = .8, delay = 0 } = {}) {
    const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, .5, 0), sheet(color, .7));
    m.position.copy(at);
    return this.timed(m, life + delay, (k, mesh) => {
      const t = Math.max(0, (k * (life + delay) - delay) / life);
      mesh.visible = k * (life + delay) >= delay;
      const w = radius * Math.sin(Math.PI * Math.min(1, t * 1.4)) + .02;
      mesh.scale.set(w, height * ease(t * 3), w);
      mesh.material.opacity = .75 * (1 - t);
    });
  }
  // Jagged lightning between points, re-cut every frame so it flickers.
  bolt(points, color, { life = .35, jitter = .22 } = {}) {
    const n = (points.length - 1) * 8 + 1, pos = new Float32Array(n * 3);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const m = new T.Line(g, new T.LineBasicMaterial({ color, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    return this.timed(m, life, (k, line) => {
      let i = 0;
      for (let s = 0; s < points.length - 1; s++) for (let j = 0; j < (s === points.length - 2 ? 9 : 8); j++) {
        const a = points[s], b = points[s + 1], u = j / 8, edge = j === 0 || j === 8 ? 0 : jitter;
        pos[i++] = a.x + (b.x - a.x) * u + (Math.random() - .5) * edge;
        pos[i++] = a.y + (b.y - a.y) * u + (Math.random() - .5) * edge;
        pos[i++] = a.z + (b.z - a.z) * u + (Math.random() - .5) * edge;
      }
      line.geometry.attributes.position.needsUpdate = true;
      line.material.opacity = 1 - k * k;
    });
  }
  // Hexagonal energy dome (an icosahedron wireframe) that rises and holds.
  // Tall enough to cover a hero (about 2.4 m), with a faint fill inside.
  dome(at, color, { radius = 1.4, life = 1.1 } = {}) {
    const g = new T.Group();
    g.add(new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color, wireframe: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
    g.add(new T.Mesh(new T.IcosahedronGeometry(.98, 2), glow(color, .12)));
    g.position.copy(at);
    return this.timed(g, life, (k, group) => {
      const r = radius * ease(k * 2.5);
      group.scale.set(r, r * 1.75, r * .8);
      group.rotation.y = k * 1.2;
      const fade = Math.min(1, (1 - k) * 2);
      group.children[0].material.opacity = fade * .85;
      group.children[1].material.opacity = fade * .12;
    });
  }
  // Jagged earth pillars erupting in a circle, then sinking back.
  spikes(at, color, { count = 8, radius = 1.1, height = 1, life = .9 } = {}) {
    const g = new T.Group(), mat = new T.MeshToonMaterial({ color, emissive: color, emissiveIntensity: .35 });
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2 + Math.sin(i * 7) * .3, h = height * (.7 + (i % 3) * .2);
      const cone = new T.Mesh(new T.ConeGeometry(.16, h, 5), mat);
      cone.position.set(Math.cos(a) * radius * (.8 + (i % 2) * .3), h / 2, Math.sin(a) * radius * .55);
      cone.rotation.z = Math.cos(a) * -.25;
      cone.rotation.x = Math.sin(a) * .25;
      g.add(cone);
    }
    g.position.copy(at);
    return this.timed(g, life, (k, group) => {
      const up = k < .2 ? ease(k / .2) : k > .7 ? 1 - ease((k - .7) / .3) : 1;
      group.scale.set(1, Math.max(.01, up), 1);
    });
  }
  // A crescent slash (half ring) sweeping out from a point, facing the camera.
  crescent(at, color, { radius = 1.4, life = .4, tilt = -.6, flip = 1 } = {}) {
    const m = new T.Mesh(new T.RingGeometry(.82, 1, 40, 1, -Math.PI / 2, Math.PI), sheet(color, 1));
    m.position.copy(at);
    m.rotation.z = tilt;
    m.scale.x = flip;
    return this.timed(m, life, (k, mesh) => {
      const r = .4 + radius * ease(k * 1.5);
      mesh.scale.set(flip * r, r, r);
      mesh.material.opacity = 1 - k;
    });
  }
  // A glowing sphere: a meteor head, a singularity core, a supernova.
  sphere(at, color, { radius = .6, life = .6, grow = 1, dark = false } = {}) {
    const mat = dark ? new T.MeshBasicMaterial({ color: 0x07000f, transparent: true, depthWrite: false }) : glow(color, .8);
    const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), mat);
    m.position.copy(at);
    return this.timed(m, life, (k, mesh) => {
      const r = radius * (grow >= 1 ? .3 + (grow - .3) * ease(k) : 1 - (1 - grow) * ease(k));
      mesh.scale.setScalar(Math.max(.01, r));
      mesh.material.opacity = (dark ? .95 : .8) * (k > .7 ? 1 - (k - .7) / .3 : 1);
    });
  }
  place(s) {
    const k = Math.min(1, Math.max(0, s.t) / s.dur), p = s.from.clone().lerp(s.to, k);
    p.y += s.arc * 4 * k * (1 - k);
    const dir = p.clone().sub(s.last);
    if (dir.lengthSq() > 1e-8) s.mesh.quaternion.setFromUnitVectors(X, dir.normalize());
    else s.mesh.quaternion.setFromUnitVectors(X, s.to.clone().sub(s.from).normalize());
    s.mesh.position.copy(p);
    return p;
  }
  burst(at, color, n, opts = {}) { this.particles.emit(at, color, { n, ...opts }); }
  laser(id, from, to, color, alpha) {
    let m = this.lasers.get(id);
    if (!m) {
      m = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
      m.frustumCulled = false;
      this.scene.add(m);
      this.lasers.set(id, m);
    }
    m.visible = alpha > .01;
    if (!m.visible) return;
    m.material.color.set(color);
    const d = to.clone().sub(from), len = d.length();
    m.position.copy(from);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    m.scale.set(1 + alpha, len, 1 + alpha);
    m.material.opacity = alpha * .85;
  }
  update(dt) {
    for (const s of this.shots) {
      s.t += dt;
      s.mesh.visible = s.t >= 0;
      if (s.t < 0) continue;
      const p = this.place(s), big = s.kind === 'orb' || s.kind === 'shell';
      for (let i = 0; i < (big ? 4 : 3); i++) this.particles.emit(s.last.clone().lerp(p, i / 3), s.trail, { speed: big ? .35 : .12, life: big ? .4 : .26, size: (big ? .13 : .065) * s.big });
      if (s.spiral != null) {
        const a = s.t * 38, off = new T.Vector3(0, Math.cos(a) * .16, Math.sin(a) * .16);
        this.particles.emit(p.clone().add(off), s.spiral, { speed: .05, life: .35, size: .08 });
      }
      s.last.copy(p);
      if (s.t >= s.dur) s.done = true;
    }
    for (const f of this.timedFx) {
      f.age += dt;
      f.update(Math.min(1, f.age / f.life), f.mesh);
      if (f.age >= f.life) f.done = true;
    }
    for (const f of this.timedFx) if (f.done) {
      this.scene.remove(f.mesh);
      f.mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    this.timedFx = this.timedFx.filter(f => !f.done);
    for (const s of this.shots) if (s.done) {
      this.scene.remove(s.mesh);
      s.mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    this.shots = this.shots.filter(s => !s.done);
    this.particles.update(dt);
  }
}
