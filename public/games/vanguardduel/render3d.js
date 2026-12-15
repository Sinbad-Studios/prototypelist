import * as T from 'three';
import { BY_ID } from './cards.js';
import { makeArena, makeFighter, clearScene } from './models.js';
import { portrait } from './art.js';

const pitch = 12 * Math.PI / 180, fov = 35;
const span = 2 * Math.tan(fov * Math.PI / 360);
const laneX = f => (f.side ? 1 : -1) * [2.2, 4.2, 6.2][f.slot];
const laneZ = f => [0, .8, -.8][f.slot];
const clamp = n => Math.min(1, Math.max(0, n));
const mix = (a, b, n) => a + (b - a) * n;
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
const player = '#4af2ff', rival = '#ff6162';

function clips(events) {
  const all = [], shields = events.filter(e => e.type === 'shield');
  if (shields.length) all.push({ ...shields.at(-1), braced: new Set(shields.map(e => e.attackerId)), length: .37, impact: .17 });
  for (const event of events) {
    if (event.type === 'shield') continue;
    const attack = ['hit', 'miss', 'counter'].includes(event.type), heavy = event.isCrit || event.isKilled;
    const fast = event.type === 'counter' || (event.cardId && event.cardId === all.at(-1)?.cardId);
    const length = attack ? (fast && !heavy ? .41 : .73) : event.isKilled ? .61 : event.type === 'cast' ? .39 : .3;
    all.push({ ...event, attack, heavy, length, impact: attack ? length * .5 : length * .31 });
  }
  return all;
}

// Wall clock before impact is unscaled. A finisher holds the exact impact
// pose, then advances 240 ms of scene time over 600 ms of wall time.
function timeAt(clip, elapsed) {
  if (!clip.heavy || elapsed < clip.impact) return { time: elapsed, phase: 'playing' };
  const after = elapsed - clip.impact - .15;
  if (after < 0) return { time: clip.impact, phase: 'hitstop' };
  const slow = clip.isKilled ? Math.min(.6, after) : 0;
  return { time: clip.impact + after - slow * .6, phase: slow && slow < .6 ? 'slow' : 'playing' };
}

export class Stage {
  constructor(host) {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.fx = document.createElement('canvas');
    this.ctx = this.fx.getContext('2d');
    host.append(this.canvas, this.fx);
    this.camera = new T.PerspectiveCamera(fov, 1, .1, 110);
    this.scene = new T.Scene();
    try {
      const context = this.canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (context) this.gpu = new T.WebGLRenderer({ canvas: this.canvas, context, alpha: true, antialias: true });
    } catch { /* The illustrated canvas stage shares the event timeline. */ }
    this.host.dataset.renderer = this.gpu ? 'webgl2' : 'canvas';
    this.canvas.addEventListener('webglcontextlost', () => {
      this.gpu = null;
      this.canvas.hidden = true;
      this.host.dataset.renderer = 'canvas';
    });
    this.units = [];
    this.clock = 0;
    this.rate = 1;
    this.run = this.run.bind(this);
    new ResizeObserver(() => this.resize()).observe(host);
    document.addEventListener('visibilitychange', () => this.schedule());
  }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.w = w;
    this.h = h;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.gpu?.setPixelRatio(ratio);
    this.gpu?.setSize(w, h, false);
    this.fx.width = w * ratio;
    this.fx.height = h * ratio;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.distance = Math.max(6.25, (this.units.length === 4 ? 11.8 : 15) / this.camera.aspect) / span;
  }
  show(match, units, skins = {}) {
    this.units = units;
    this.match = match;
    this.skins = skins;
    this.host.dataset.arena = match.arena;
    this.host.dataset.phase = 'idle';
    this.zoom = 1;
    this.focus = 0;
    this.hidden = false;
    this.paused = false;
    this.notes = [];
    this.resize();
    clearScene(this.scene);
    if (this.gpu) makeArena(this.scene, match.arena);
    this.actors = units.map(f => {
      const img = new Image();
      img.src = 'data:image/svg+xml,' + encodeURIComponent(portrait(f.hero, !!f.side));
      return { mesh: this.gpu && makeFighter(this.scene, f, !f.side && skins[f.hero]), img,
        x: laneX(f), z: laneZ(f), fallen: f.hp ? 0 : 1, location: new T.Vector3() };
    });
    this.schedule();
  }
  pause(value) { this.paused = value; this.schedule(); }
  schedule() {
    this.last = null;
    cancelAnimationFrame(this.raf);
    if (!this.hidden && !document.hidden && !this.paused && this.actors) this.raf = requestAnimationFrame(this.run);
  }
  hide() {
    this.hidden = true;
    this.sequence = [];
    this.done?.();
    this.done = null;
    this.schedule();
  }
  play(events, impact) {
    this.sequence = clips(events);
    this.impact = impact;
    this.elapsed = 0;
    return new Promise(resolve => { this.done = resolve; });
  }
  run(now) {
    this.raf = requestAnimationFrame(this.run);
    const dt = this.last ? Math.min(.09, (now - this.last) / 1000) : 0;
    this.last = now;
    if (!this.w) return;
    const c = this.sequence?.[0];
    let time = 0, phase = 'idle', step = dt;
    if (c) {
      this.elapsed += dt * this.rate;
      ({ time, phase } = timeAt(c, this.elapsed));
      step = time - (c.time || 0);
      c.time = time;
      if (time >= c.impact && !c.landed) {
        c.landed = true;
        this.units = c.units;
        this.impact(c);
        this.addNotes(c);
      }
    }
    if (this.host.dataset.phase !== phase) this.host.dataset.phase = phase;
    this.clock += step;
    this.draw(c, time, step);
    if (c && time >= c.length) {
      this.sequence.shift();
      this.elapsed = 0;
    }
    if (this.done && !this.sequence.length) {
      this.done();
      this.done = null;
    }
  }
  addNotes(c) {
    const note = (id, text, color, large = false) => this.notes.push({ id, text, color, large, age: 0 });
    if (c.braced) {
      for (const id of c.braced) note(id, `+${c.units[id].shield}`, '#85ddff');
    } else if (c.type === 'miss') note(c.targetId, 'MISS', '#fff');
    else if (c.healed) note(c.targetId, `+${c.healed}`, '#7fffa9');
    else if (c.damage) note(c.targetId, `${c.isCrit ? 'CRIT ' : ''}−${c.damage}`, c.isCrit ? '#ffdc57' : c.absorbed >= c.damage ? '#86dfff' : '#fff0df', c.isCrit);
    if (c.enteredLastStand) note(c.targetId, 'LAST STAND', '#ffb63c', true);
  }
  draw(c, time, dt) {
    const { ctx, w, h, camera, units, actors, distance } = this;
    const p = c ? clamp(time / c.length) : 0;
    const contact = c?.landed ? clamp((time - c.impact) / (c.length - c.impact)) : 0;
    const attacker = c && units[c.attackerId], target = c && units[c.targetId];
    const focus = c?.attack ? (laneX(attacker) + laneX(target)) * .5 : 0;
    const punch = c?.attack ? smooth(p * 3.6) * smooth((1 - p) * 3) : 0;
    this.zoom = mix(this.zoom, 1 + .25 * punch, clamp(dt * 21));
    this.focus = mix(this.focus, focus * punch, clamp(dt * 21));
    const shake = c?.heavy && c.landed ? .145 * (1 - contact) : 0;
    const d = distance / this.zoom;
    const lift = distance * (camera.aspect > 1.6 ? .019 : .052);
    camera.position.set(this.focus + Math.cos(time * 113) * shake, 1.33 + lift + d * Math.sin(pitch) + Math.sin(time * 88) * shake, d * Math.cos(pitch));
    camera.rotation.x = -pitch;
    camera.updateMatrixWorld();
    if (this.gpu) {
      this.scene.fog.near = d + 1;
      this.scene.fog.far = d + 21;
    }
    ctx.clearRect(0, 0, w, h);
    if (!this.gpu) this.flatArena();
    for (const f of units) {
      const actor = actors[f.id], direction = f.side ? -1 : 1;
      const active = c?.attackerId === f.id, hit = c?.targetId === f.id && c.landed && c.damage;
      const cast = active && (f.hero === 'mag' || c.type === 'cast');
      const melee = active && c.attack && f.range === 'Melee';
      const attack = active && (cast || c.attack) ? Math.sin(p * Math.PI) : 0;
      const dash = melee ? smooth(p * 2.6) * smooth((1 - p) * 2.55) : 0;
      const brace = c?.braced?.has(f.id) ? Math.sin(p * Math.PI) : 0;
      const stagger = hit ? Math.sin((.16 + .84 * contact) * Math.PI) * (c.isCrit ? 1 : .42) : 0;
      const bob = .043 * Math.sin(this.clock * 2.9 + f.id * 1.7);
      actor.fallen = f.hp ? 0 : Math.min(1, actor.fallen + dt * 3.4);
      const fall = smooth(actor.fallen), kneel = f.ticks ? .42 : 0;
      actor.x = mix(actor.x, laneX(f), clamp(dt * 12));
      actor.z = mix(actor.z, laneZ(f), clamp(dt * 12));
      const lane = mix(actor.x, dash ? laneX(target) - direction * 1.18 : actor.x, dash) - direction * stagger * .68;
      const z = mix(actor.z, dash ? laneZ(target) + .6 : actor.z, dash);
      // Orthographic assist on X: cancel depth parallax between staggered
      // lanes, retaining the perspective pitch, scale and actual lane depth.
      const x = lane - (lane - this.focus) * z * Math.cos(pitch) / d;
      const y = Math.sin(dash * Math.PI) * .32;
      const scale = f.part ? 1.08 : (this.match.boss && f.side && !f.home ? 1.16 : 1) * (f.hero === 'tnk' ? 1.045 : 1);
      actor.location.set(x, y + .1, z).project(camera);
      actor.px = (.5 + actor.location.x * .5) * w;
      actor.py = (.5 - actor.location.y * .5) * h;
      actor.size = h / (span * (d - z)) * scale;
      actor.bob = bob;
      if (this.gpu) {
        const { root, arm, rear, hand, legs, head, body, shade } = actor.mesh;
        root.visible = fall < 1;
        root.scale.set(direction * scale, scale, scale);
        root.position.set(x, y, z);
        root.rotation.z = direction * fall * 1.47;
        root.rotation.y = -direction * (f.part ? .16 : .34);
        shade.visible = !fall;
        body.position.y = .83 + bob - .15 * brace - kneel;
        body.rotation.z = -.08 - dash * .25 + stagger * .42 - brace * .13 - kneel * .4;
        head.rotation.z = bob + stagger * .25 - kneel * .46;
        head.rotation.y = -.16 + bob;
        const swing = melee ? .9 * smooth(p * 3.5) - 2.18 * smooth((p - .32) * 5.8) + 1.28 * smooth((p - .61) * 2.6) : 0;
        arm.rotation.z = .08 + bob + brace * .95 + (cast ? .95 : .51) * attack + swing * .39;
        rear.rotation.z = .13 - bob + swing * .64 + attack * .38;
        hand.rotation.z = (f.range === 'Melee' ? -.66 : -.27) + swing + (cast ? -.52 : -.29) * attack;
        for (let i = 0; i < 2; i++) legs[i].rotation.z = (i ? -1 : 1) * (.19 + Math.sin(p * 14) * dash * .59 + kneel) - kneel * .55;
      } else this.flatActor(actor, f, fall, kneel, attack, stagger);
    }
    if (this.gpu) this.gpu.render(this.scene, camera);
    this.motes();
    for (const f of units) if (f.hp) this.bars(actors[f.id], f);
    if (c?.attack) this.trail(actors[c.attackerId], actors[c.targetId], attacker, c, p, contact);
    this.floatText(dt);
  }
  flatArena() {
    const { ctx: g, w, h } = this;
    const forge = this.match.arena === 'Ashen Foundry';
    g.fillStyle = forge ? '#582e38' : '#454f70';
    g.fillRect(0, h * .52, w, h);
    for (let x = 0; x < w; x += 39) g.fillRect(x, h * .52 - 13, 24, 14);
    g.fillStyle = forge ? '#361f31' : '#273550';
    g.fillRect(0, h * .6, w, h);
    g.strokeStyle = '#ffbe6455';
    g.beginPath(); g.ellipse(w / 2, h * .73, w * .42, h * .12, 0, 0, 7); g.stroke();
  }
  flatActor(actor, f, fall, kneel, attack, stagger) {
    if (fall >= 1) return;
    const { ctx: g } = this, { px, py, size, img, bob } = actor;
    g.save();
    g.translate(px, py);
    g.scale(size, size);
    g.rotate((f.side ? -1 : 1) * (fall * 1.55 - attack * .22 + stagger * .39));
    g.translate(0, kneel - bob);
    g.fillStyle = f.side ? rival : player;
    g.fillRect(-.49, -.9, .98, .76);
    g.fillStyle = '#121932';
    g.fillRect(-.49, -.51, .41, .63); g.fillRect(.08, -.51, .41, .63);
    if (img.naturalWidth) g.drawImage(img, -.94, -2.49, 1.88, 1.88);
    g.restore();
  }
  motes() {
    const { w, h, clock, ctx: g } = this;
    if (this.match.arena === 'Rain-Slicked Docks') {
      g.strokeStyle = '#c0ebff75'; g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < 105; i++) {
        const x = ((i * 107 - clock * 58) % w + w) % w, y = (i * 31 + clock * 332) % h;
        g.moveTo(x, y); g.lineTo(x - 2, y + 9);
      }
      g.stroke(); return;
    }
    for (let i = 0; i < 44; i++) {
      const k = (clock * .17 + i * .377) % 1;
      g.fillStyle = `rgba(255,212,131,${Math.sin(k * Math.PI) * .8})`;
      g.fillRect((i * 97 + Math.sin(clock + i) * 13) % w, (.96 - k) * h, 2, 2 + i % 3);
    }
  }
  bars(a, f) {
    const { px, py, size } = a, { ctx: g } = this;
    const w = Math.min(size * 1.64, 69), left = px - w / 2;
    const top = Math.max(this.match.boss ? 51 : 33, py - size * (f.ticks ? 2.42 : f.part ? 3.62 : 3.04));
    const tint = f.side ? rival : player;
    g.fillStyle = '#091023db';
    g.fillRect(left - 2, top - 2, w + 4, 8);
    g.fillStyle = f.ticks ? '#ffbc49' : tint;
    g.fillRect(left, top, w * f.hp / f.maxHp, 4);
    if (f.shield > 0) {
      g.fillStyle = '#97ceff';
      g.fillRect(left, top - 4, w * Math.min(1, f.shield / f.maxHp), 3);
      g.strokeStyle = '#84dffcc4';
      g.lineWidth = 1.7;
      g.beginPath(); g.ellipse(px, py - 1.2 * size, .9 * size, 1.41 * size, 0, 0, 7); g.stroke();
    }
    if (f.ticks || f.status.length) {
      g.strokeStyle = f.ticks ? '#ff8e34' : tint;
      g.lineWidth = 2;
      g.beginPath(); g.ellipse(px, py, .73 * size, .2 * size, 0, 0, 7); g.stroke();
      if (f.ticks) {
        g.fillStyle = '#ffb42b';
        for (let i = 0; i < f.ticks; i++) g.fillRect(left + i * 7, top, 5, 5);
        for (let i = 0; i < 18; i++) {
          const n = (this.clock * 1.6 + i * .16) % 1;
          g.fillRect(px + Math.cos(i * 5) * .63 * size, py - size * n * 1.73, 2, (1 - n) * 11);
        }
      }
    }
  }
  trail(a, t, actor, c, p, contact) {
    const { ctx: g } = this;
    const comet = !actor.side && this.skins.trail;
    const color = actor.side ? '#ffab56' : comet ? '#ff98ff' : '#79efff', direction = actor.side ? -1 : 1;
    if (comet && p > .2 && p < .8) {
      g.save(); g.fillStyle = '#ffdefc'; g.shadowColor = color; g.shadowBlur = 9;
      for (let i = 0; i < 18; i++) {
        const t = (p * 2 + i * .36) % 1;
        g.fillRect(a.px - t * a.size * 2, a.py - a.size * (1.3 + Math.sin(i) * .6), 5 * (1 - t), 3);
      }
      g.restore();
    }
    const x = t.px, y = t.py - 1.32 * t.size;
    if (actor.range === 'Ranged' && p > .19 && p < .52) {
      const travel = clamp((p - .19) / .31), start = a.px + a.size * direction * .98, top = a.py - 1.54 * a.size;
      const tipX = mix(start, x, travel), tipY = mix(top, y, travel);
      g.save(); g.shadowColor = color; g.shadowBlur = 9; g.strokeStyle = color; g.lineWidth = 3;
      g.beginPath(); g.moveTo(mix(start, x, Math.max(0, travel - .26)), mix(top, y, Math.max(0, travel - .26)));
      g.lineTo(tipX, tipY); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(tipX, tipY, actor.hero === 'mag' ? 7 : 3, 0, Math.PI * 2); g.fill(); g.restore();
    } else if (actor.range === 'Melee' && p > .26 && p < .65) {
      g.save(); g.translate(a.px, a.py - a.size * 1.3); g.scale(direction, 1);
      g.beginPath(); g.arc(0, 0, a.size * 1.38, -1.54, -1.54 + (p - .26) * 6);
      g.lineWidth = Math.max(2, .087 * a.size); g.strokeStyle = color; g.stroke(); g.restore();
    }
    if (c.landed && c.type !== 'miss') {
      g.save(); g.globalAlpha = 1 - contact;
      if (c.heavy) { g.fillStyle = '#fff0bd35'; g.fillRect(0, 0, this.w, this.h); }
      g.strokeStyle = c.isCrit ? '#ffcd4d' : '#fff'; g.lineWidth = c.heavy ? 3 : 2;
      g.beginPath();
      for (let i = 0; i < 15; i++) {
        const angle = i * 2.39, dist = t.size * (.55 + i % 3 * .28) * (.55 + contact);
        const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
        g.moveTo(x + dx * contact, y + dy * contact); g.lineTo(x + dx, y + dy);
      }
      g.stroke(); g.restore();
    }
  }
  floatText(dt) {
    const { ctx: g, w } = this;
    const rows = [];
    for (const n of this.notes) {
      const a = this.actors[n.id];
      n.age += dt;
      const size = Math.max(13, Math.min(22, w * .039)) * (n.large ? 1.26 : 1);
      g.font = `900 ${size}px system-ui`;
      const pad = g.measureText(n.text).width * .5 + 4;
      const x = Math.min(w - pad, Math.max(pad, a.px));
      rows[n.id] = (rows[n.id] || 0) + 1;
      const y = Math.max(size, a.py - a.size * 1.99 - n.age * 50 - (rows[n.id] - 1) * size * 1.27);
      g.save(); g.textAlign = 'center'; g.globalAlpha = clamp(3 - n.age * 3.8);
      g.strokeStyle = '#081024'; g.lineWidth = 4; g.lineJoin = 'round';
      g.strokeText(n.text, x, y); g.fillStyle = n.color; g.fillText(n.text, x, y); g.restore();
    }
    this.notes = this.notes.filter(n => n.age < .79);
  }
}

export function actionLabel(c) {
  if (c.braced) return 'Shields up';
  return c.label || BY_ID[c.cardId]?.name || 'Last Stand';
}
