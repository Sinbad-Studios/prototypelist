import * as T from 'three';
import { BY_ID } from './cards.js';
import { makeArena, clearScene } from './models.js';
import { makeHero } from './heroes3d.js';
import { pose } from './pose.js';
import { setShaderTime } from './rig.js';
import { Fx3D, Ribbon, projectileMesh } from './vfx3d.js';
import { portrait } from './art.js';
import { EXEC_ZOOM, MAJESTIC_ZOOM, PACE, SLOW_MO, flightOf, meleeMotion, popup, rangedMotion, recoilCurve, timeAt, timeline } from './animator.js';
import { bodyAt, signatureOf } from './signature.js';
import { effectiveSpeed } from './engine.js';

// v7 overhead plates: combat class badge colours and matchup arc colours.
export const CLASS_BADGE = Object.freeze({ Vanguard: ['V', '#7db2ff'], Skirmisher: ['S', '#c995ff'], Marksman: ['M', '#74e8aa'], Arcane: ['A', '#ffd35c'] });
export const ARC_COLORS = Object.freeze({ strong: '#3fe08a', weak: '#ff5a5f', neutral: '#ffd25c', ally: '#7cf4ff' });
const box = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
function fit(g, text, max, size, weight = 800) {
  for (; size > 7; size -= .5) { g.font = `${weight} ${size}px system-ui`; if (g.measureText(text).width <= max) break; }
  return size;
}
function shieldIcon(g, x, y, s, color) {
  g.fillStyle = color; g.beginPath();
  g.moveTo(x + s / 2, y); g.lineTo(x + s, y + s * .2); g.lineTo(x + s * .92, y + s * .62); g.lineTo(x + s / 2, y + s); g.lineTo(x + s * .08, y + s * .62); g.lineTo(x, y + s * .2);
  g.closePath(); g.fill();
}
function boltIcon(g, x, y, s, color) {
  g.fillStyle = color; g.beginPath();
  g.moveTo(x + s * .62, y); g.lineTo(x + s * .12, y + s * .58); g.lineTo(x + s * .46, y + s * .58); g.lineTo(x + s * .3, y + s);
  g.lineTo(x + s * .88, y + s * .38); g.lineTo(x + s * .54, y + s * .38); g.closePath(); g.fill();
}

// MODEL enlarges the slim v5 figures to the old silhouettes' screen size;
// overlays keep their old anchors, which now sit just above the heads.
const pitch = 12 * Math.PI / 180, fov = 35, TURN = .42, IMPACT_FX = .45, MODEL = 1.2;
const SHOTS = { arc: ['arrow', .55], xbow: ['bolt', .08], due: ['bullet', 0], snp: ['bullet', 0], mag: ['orb', .25], char_healer: ['orb', .2] };
const BURST = { asn: 0x9dff6a, mag: 0xd59bff, char_healer: 0xffe27a };
const tmp = new T.Vector3(), tmp2 = new T.Vector3();
const world = (o, out = new T.Vector3()) => o.getWorldPosition(out);
const span = 2 * Math.tan(fov * Math.PI / 360);
const laneX = f => (f.side ? 1 : -1) * [2.2, 4.2, 6.2][f.slot];
const laneZ = f => [0, .8, -.8][f.slot];
const clamp = n => Math.min(1, Math.max(0, n));
const mix = (a, b, n) => a + (b - a) * n;
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
const player = '#4af2ff', rival = '#ff6162';
const rarityColor = { Common: '#a8b8ca', Unique: '#54daa4', Rare: '#5b9cff', Majestic: '#ff6672' };
const guns = new Set(['due', 'snp', 'xbow']), casters = new Set(['mag', 'char_healer']);
const strikes = new Set(['hit', 'miss']);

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
    this.slow = 0;
    this.hidden = false;
    this.paused = false;
    this.notes = [];
    this.shards = [];
    this.rings = [];
    this.flashes = [];
    this.resize();
    clearScene(this.scene);
    this.vfx = null;
    if (this.gpu) {
      makeArena(this.scene, match.arena);
      this.vfx = new Fx3D(this.scene);
    }
    this.actors = units.map(f => {
      const img = new Image();
      img.src = 'data:image/svg+xml,' + encodeURIComponent(portrait(f.hero, !!f.side));
      const rig = this.gpu ? makeHero(this.scene, f, !f.side && skins[f.hero]) : null;
      const trail = rig && (!f.side && skins.trail ? 0xff98ff : BURST[f.hero] || rig.team.trail);
      return { mesh: rig, img, x: laneX(f), z: laneZ(f), lastX: laneX(f), fallen: f.hp ? 0 : 1, kneel: f.ticks ? 1 : 0,
        location: new T.Vector3(), hitAt: -9, hitPower: 0, trail, history: [], ribbons: rig ? rig.trails.map(() => new Ribbon(this.scene, trail)) : [] };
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
    this.sequence = timeline(events);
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
      // Scene time stops for the hit-stop and crawls during slow motion.
      step = time - (c.time || 0);
      c.time = time;
      if (time >= c.impact && !c.landed) {
        c.landed = true;
        this.units = c.units;
        this.impact(c);
        this.land(c);
      }
    }
    if (this.host.dataset.phase !== phase) this.host.dataset.phase = phase;
    // The playing card, for QA scripts (as data-phase is).
    const playing = c?.card ? `${c.card}:${c.stage}` : '';
    if (this.host.dataset.card !== playing) this.host.dataset.card = playing;
    this.clock += step;
    this.draw(c, time, step, phase, dt * this.rate);
    if (c && time >= c.length) {
      this.sequence.shift();
      this.elapsed = 0;
    }
    if (this.done && !this.sequence.length) {
      this.done();
      this.done = null;
    }
  }
  land(c) {
    const note = (id, text, color, large = false) => this.notes.push({ id, text, color, large, age: 0 });
    if (c.braced) {
      for (const id of c.braced) note(id, `+${c.units[id].shield}`, '#85ddff');
      return;
    }
    const text = popup(c);
    if (text) note(c.targetId, text, c.type === 'miss' ? '#fff' : c.healed ? '#7fffa9' : c.isCrit ? '#ffdc57'
      : c.absorbed >= c.damage ? '#86dfff' : '#fff0df', c.isCrit || c.cinematic);
    if (c.enteredLastStand) note(c.targetId, 'LAST STAND', '#ffb63c', true);
    // v7 transparency: say when the class matchup changed the damage.
    if (c.type === 'hit' && c.damage && c.matchup && c.matchup !== 'neutral') {
      this.notes.push({ id: c.targetId, text: c.matchup === 'strong' ? 'STRONG ×1.38' : 'WEAK ×0.68',
        color: c.matchup === 'strong' ? '#6dff9e' : '#ff9aa2', small: true, age: 0 });
    }
    const target = this.actors[c.targetId];
    if (c.damage && c.type !== 'miss') {
      target.hitAt = this.clock;
      target.hitPower = c.isCrit || c.cinematic ? 1 : 0;
      // The model flashes white in its shader; the canvas stage gets a glow.
      if (!this.gpu) this.flashes.push({ id: c.targetId, age: 0, strong: c.isCrit || c.cinematic });
      if (this.vfx && target.mesh) {
        const at = world(target.mesh.chest, tmp), color = this.actors[c.attackerId]?.trail ?? 0xffffff, big = c.isCrit || c.cinematic || c.isKilled;
        this.vfx.burst(at, color, big ? 34 : 18, { speed: big ? 4.2 : 3, life: .45, size: .09, gravity: 3.5 });
        if (c.isCrit) this.vfx.burst(at, 0xffd65c, 18, { speed: 5, life: .5, size: .11, gravity: 2 });
      }
    }
    if (c.shatter) {
      for (let i = 0; i < 18; i++) {
        const angle = i / 18 * Math.PI * 2 + Math.sin(i * 7) * .3, speed = .9 + (i % 4) * .35;
        this.shards.push({ id: c.targetId, x: 0, y: 0, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - .9, age: 0, spin: i });
      }
    }
    if (c.ring) this.rings.push({ id: c.targetId, color: c.ring === 'crimson' ? '#ff3b4e' : '#ffd25c', age: 0 });
    // v9: the first beat of a signature play sets off its impact effects;
    // a counter strikes with parry sparks.
    if (c.card && (c.stage === 'lead' || c.stage === 'cast')) this.impactFx(c, signatureOf(c.card));
    if (c.type === 'counter' && this.vfx && this.actors[c.attackerId]?.mesh) {
      this.vfx.burst(world(this.actors[c.attackerId].mesh.chest).clone(), 0xfff3c4, 26, { speed: 4, life: .3, size: .08 });
    }
  }
  // v9 signature wind-up: one-time rune circles, light pillars and smoke at
  // the start of the play, then particles every frame until the impact.
  signatureFx(c, sig, time) {
    const rig = sig && this.actors[c.actor ?? c.attackerId]?.mesh;
    let laser = false;
    if (rig) {
      const span = Math.max(.01, c.impact - c.reveal), k = (time - c.reveal) / span;
      if (c.stage !== 'follow' && !c.sigStart && time >= c.reveal) {
        c.sigStart = true;
        const feet = rig.root.position.clone().setY(.03), life = span + .35;
        if (sig.windup.includes('runes')) {
          this.vfx.ring(feet, sig.color, { radius: 1.35, life, width: .06 });
          this.vfx.ring(feet, sig.color, { radius: .95, life, width: .1, delay: .08 });
        }
        if (sig.windup.includes('beamSelf')) this.vfx.beam(feet, sig.color, { height: 6, radius: .55, life });
        if (sig.windup.includes('smoke')) this.vfx.burst(world(rig.chest), 0x2a1a3a, 26, { speed: 1.6, life: .7, size: .28, drag: 3 });
      }
      if (k >= 0 && k <= 1) {
        const chest = world(rig.chest).clone(), jitter = (x, y, z) => new T.Vector3((Math.random() - .5) * x, (Math.random() - .5) * y, (Math.random() - .5) * z);
        for (const fx of sig.windup) {
          if (fx === 'aura' && Math.random() < .85) this.vfx.burst(chest.clone().add(jitter(.7, 1, .45)), sig.color, 1, { speed: .3, up: 1.3, life: .5, size: .11 });
          else if (fx === 'charge' && Math.random() < .7) {
            const at = world(rig.muzzles[0] || rig.chest).clone(), off = jitter(1.5, 1.5, .8);
            this.vfx.burst(at.clone().add(off), sig.color, 1, { speed: 0, life: .3, size: .08, vel: off.multiplyScalar(-3.2) });
          } else if (fx === 'wind' && Math.random() < .85) {
            const a = this.clock * 9 + Math.random();
            this.vfx.burst(chest.clone().add(new T.Vector3(Math.cos(a) * .75, (Math.random() - .5) * 1.3, Math.sin(a) * .45)), sig.color, 1,
              { speed: .2, life: .35, size: .07, vel: new T.Vector3(-Math.sin(a) * 2.6, .4, Math.cos(a) * 1.5) });
          } else if (fx === 'smoke' && Math.random() < .5) this.vfx.burst(chest, 0x3a2050, 1, { speed: .6, life: .6, size: .32, drag: 3 });
          else if (fx === 'runes' && Math.random() < .6) {
            const a = this.clock * 4 + Math.random() * 6.28;
            this.vfx.burst(rig.root.position.clone().add(new T.Vector3(Math.cos(a) * 1.25, .1, Math.sin(a) * .7)), sig.color, 1, { speed: .1, up: .9, life: .5, size: .09 });
          } else if (fx === 'laser' && k < .97) {
            const foe = this.actors[c.targetId]?.mesh;
            if (foe) {
              laser = true;
              this.vfx.laser('sig', world(rig.muzzles.at(-1) || rig.chest).clone(), world(foe.chest).clone(), sig.color, Math.min(1, k * 1.6));
            }
          }
        }
      }
    }
    if (!laser) this.vfx.laser('sig', tmp, tmp, 0xff2a3a, 0);
  }
  // v9 release: a sky arrow and its rain, muzzle flashes, tracers, shock rings.
  releaseFx(c, sig) {
    const rig = this.vfx && this.actors[c.actor ?? c.attackerId]?.mesh;
    if (!rig) return;
    const muzzle = world(rig.muzzles[(c.shot || 0) % Math.max(1, rig.muzzles.length)] || rig.chest).clone();
    const foe = this.actors[c.targetId]?.mesh, to = foe ? world(foe.chest).clone() : muzzle.clone();
    for (const fx of sig.release) {
      if (fx === 'skyArrow' && c.stage === 'lead') {
        this.vfx.shoot({ kind: 'arrow', from: muzzle, to: muzzle.clone().add(new T.Vector3(0, 8, 0)), dur: .22, color: sig.color, trail: sig.color, spiral: 0xffffff, big: 2 });
        // It splits into light-arrows that fall on every target, landing on the impact frame.
        const flight = flightOf(c);
        for (const id of c.targets?.length ? c.targets : [c.targetId]) {
          const t = this.actors[id]?.mesh;
          if (!t) continue;
          const at = world(t.chest).clone();
          for (let i = 0; i < 7; i++) {
            const drop = at.clone().add(new T.Vector3((Math.random() - .5) * .9, 0, (Math.random() - .5) * .6));
            this.vfx.shoot({ kind: 'arrow', from: drop.clone().add(new T.Vector3(-.6, 6, 0)), to: drop, dur: .16, elapsed: -(flight - .16) + i * .03,
              color: sig.color, trail: sig.color, big: 1.2 });
          }
        }
      }
      if (fx === 'muzzle') this.vfx.burst(muzzle, sig.color, 26, { speed: 3.2, life: .2, size: .12 });
      if (fx === 'tracer' && foe) this.vfx.bolt([muzzle, to], sig.color, { life: .24, jitter: 0 });
      if (fx === 'shockRing') this.vfx.ring(muzzle, sig.color, { radius: 1.1, life: .35, width: .2, upright: true });
      if (fx === 'flame') this.vfx.burst(muzzle, 0xff7a2a, 18, { speed: 2, life: .35, size: .14, up: .5 });
    }
  }
  // v9 impact: the move's finishing effects on its targets and allies.
  impactFx(c, sig) {
    if (!sig || !this.vfx) return;
    const me = this.units[c.actor ?? c.attackerId], a = this.actors[c.actor ?? c.attackerId]?.mesh;
    const has = id => this.actors[id]?.mesh, chest = id => world(this.actors[id].mesh.chest).clone();
    const feet = id => this.actors[id].mesh.root.position.clone().setY(.04);
    const ids = (c.targets?.length ? c.targets : [c.targetId]).filter(has);
    const main = has(c.targetId) ? c.targetId : ids[0];
    const allies = this.units.filter(u => me && u.side === me.side && u.hp && has(u.id)).map(u => u.id);
    const mirror = me?.side ? -1 : 1;
    for (const fx of sig.impact) {
      if (main == null && !['dome', 'motes', 'mist', 'beamSelf', 'smoke'].includes(fx)) continue;
      switch (fx) {
        case 'crescent': this.vfx.crescent(chest(main), sig.color, { radius: 1.7, flip: mirror }); break;
        case 'shockwave': this.vfx.ring(feet(main), sig.color, { radius: 2.7, life: .6, width: .16 }); break;
        case 'spark': for (const id of ids) this.vfx.burst(chest(id), 0xfff3c4, 24, { speed: 4.5, life: .35, size: .08 }); break;
        case 'rain': for (const id of ids) this.vfx.burst(chest(id), sig.color, 18, { speed: 2.4, life: .45, size: .09, up: 1 }); break;
        case 'vortex': for (const id of ids) this.vfx.ring(feet(id), sig.color, { radius: 1.3, life: .6, width: .3 }); break;
        case 'spikes': this.vfx.spikes(feet(main), sig.color, { radius: 1.05, height: 1.25 }); break;
        case 'dome': for (const id of allies) this.vfx.dome(feet(id).setY(0), sig.color, { radius: 1.25 }); break;
        case 'lightning': { const p = chest(main); this.vfx.bolt([p.clone().add(new T.Vector3(-mirror * 2.2, 6.5, 0)), p], 0xd8f2ff, { life: .35, jitter: .32 }); break; }
        case 'chain': { const pts = ids.map(chest); if (a) pts.unshift(world(a.muzzles[0] || a.chest).clone()); if (pts.length > 1) this.vfx.bolt(pts, sig.color, { life: .5, jitter: .28 }); break; }
        case 'meteor': case 'explosion':
          for (const id of fx === 'meteor' ? [main] : ids.slice(0, 3)) {
            this.vfx.sphere(chest(id), sig.color, { radius: fx === 'meteor' ? 1.5 : 1.05, life: .45, grow: 1.6 });
            this.vfx.burst(chest(id), 0xff8a3a, 36, { speed: 5, life: .5, size: .12, gravity: 2 });
          }
          break;
        case 'singularity': {
          const mid = ids.map(chest).reduce((s, p) => s.add(p), new T.Vector3()).multiplyScalar(1 / ids.length);
          this.vfx.sphere(mid, 0x000000, { radius: 1, life: .75, grow: .15, dark: true });
          this.vfx.ring(mid, sig.color, { radius: 2.2, life: .6, upright: true });
          for (const id of ids) this.vfx.burst(chest(id), sig.color, 14, { speed: .4, life: .5, size: .1, vel: mid.clone().sub(chest(id)).multiplyScalar(2) });
          break;
        }
        case 'beamDown': for (const id of ids) this.vfx.beam(feet(id), sig.color, { height: 7.5, radius: .5, life: .75 }); break;
        case 'beamSelf': if (a) this.vfx.beam(a.root.position.clone(), sig.color, { height: 6, radius: .5, life: .7 }); break;
        case 'motes': for (const id of allies) this.vfx.burst(chest(id), sig.color, 14, { speed: .6, up: 1.6, life: .9, size: .1 }); break;
        case 'ignite': this.vfx.burst(chest(main), 0xff6a2a, 28, { speed: 1.2, up: 1.8, life: .7, size: .13 }); break;
        case 'afterimages':
          for (let i = 0; i < 3; i++) this.vfx.crescent(chest(main), sig.color, { radius: 1.35, life: .28 + i * .09, tilt: -1.3 + i * 1.15, flip: i % 2 ? -mirror : mirror });
          break;
        case 'ring': this.vfx.ring(feet(main), sig.color, { radius: 1.6, life: .5 }); break;
        case 'shatterRing':
          this.vfx.ring(chest(main), 0x9fdcff, { radius: 1.5, life: .45, upright: true });
          this.vfx.burst(chest(main), 0xd8f4ff, 22, { speed: 3.5, life: .5, size: .1, gravity: 4 });
          break;
        case 'drain': if (a) this.vfx.burst(chest(main), sig.color, 22, { speed: .3, life: .6, size: .1, vel: world(a.chest).clone().sub(chest(main)).multiplyScalar(1.6) }); break;
        case 'mist': for (const id of allies) this.vfx.burst(feet(id).setY(.45), sig.color, 18, { speed: 1.3, life: 1.1, size: .32, drag: 2 }); break;
        case 'bleed': this.vfx.burst(chest(main), 0xff2a3a, 18, { speed: 2.2, life: .5, size: .08, gravity: 6 }); break;
        case 'poison': this.vfx.burst(chest(main), 0x9dff6a, 20, { speed: .8, up: 1.2, life: .8, size: .1 }); break;
        case 'smoke': this.vfx.burst(a ? world(a.chest).clone() : chest(main), 0x6a6a80, 32, { speed: 1.4, life: 1.1, size: .36, drag: 2.5 }); break;
      }
    }
  }
  draw(c, time, dt, phase, wall = dt) {
    const { ctx, w, h, camera, units, actors, distance } = this;
    const strike = c && strikes.has(c.type);
    const owner = c && units[c.actor ?? c.attackerId], target = c && units[c.targetId];
    const anchor = c?.melee ? units[c.anchor] : null;
    const mel = meleeMotion(c, time), rng = rangedMotion(c, time);
    const contact = c?.landed ? clamp((time - c.impact) / IMPACT_FX) : 0;
    // v9 signature move of the playing hero, for every beat of its play.
    const sig = c?.card && (c.stage === 'lead' || c.stage === 'cast' || c.stage === 'follow') ? signatureOf(c.card) : null;
    const body = sig ? bodyAt(sig, c, time) : null;
    // v9 audio cue and release effects: the swing starting or the shot
    // leaving the weapon.
    if (strike && !c.cued && time >= c.impact - (c.melee ? PACE.swing * PACE.contact : flightOf(c))) {
      c.cued = true;
      this.cue?.(c, c.melee ? 'swing' : 'fire');
      if (sig) this.releaseFx(c, sig);
    }
    // Slow motion: a smooth 1.22× dolly between attacker and target, plus a vignette.
    const cinematic = phase === 'slow' || phase === 'hitstop';
    this.slow = mix(this.slow, cinematic ? 1 : 0, clamp(wall * (cinematic ? 14 : 6)));
    const busy = strike && time >= c.reveal && time < c.impact + PACE.recoil + .15;
    const between = c && (strike || c.type === 'counter') ? (laneX(units[c.attackerId]) + laneX(target)) * .5 : 0;
    // v9: a Majestic move zooms to 1.35× (casts included, on the caster).
    const majestic = sig && c.rarity === 'Majestic' && time >= c.reveal && time < c.impact + PACE.recoil + .15;
    const zoom = cinematic ? SLOW_MO.zoom : majestic ? MAJESTIC_ZOOM : busy ? EXEC_ZOOM : 1;
    const centre = busy || !majestic ? between : laneX(units[c.actor ?? c.attackerId]);
    this.zoom = mix(this.zoom, zoom, clamp(wall * 8));
    this.focus = mix(this.focus, busy || cinematic || majestic ? centre : 0, clamp(wall * 8));
    const shake = c?.landed && (c.isCrit || c.isKilled) ? .145 * (1 - contact) : 0;
    const d = distance / this.zoom;
    const lift = distance * (camera.aspect > 1.6 ? .019 : .052);
    camera.position.set(this.focus + Math.cos(this.clock * 113) * shake, 1.33 + lift + d * Math.sin(pitch) + Math.sin(this.clock * 88) * shake, d * Math.cos(pitch));
    camera.rotation.x = -pitch;
    camera.updateMatrixWorld();
    if (this.gpu) {
      this.scene.fog.near = d + 1;
      this.scene.fog.far = d + 21;
      setShaderTime(this.clock);
    }
    ctx.clearRect(0, 0, w, h);
    if (!this.gpu) this.flatArena();
    for (const f of units) this.fighter(f, c, time, dt, d, owner, anchor, mel, rng, body);
    if (this.gpu) {
      this.signatureFx(c, sig, time);
      this.vfx.update(dt);
      this.gpu.render(this.scene, camera);
    }
    this.motes();
    // Plates fit the lane spacing: two metres at the nearest depth.
    const living = units.filter(f => f.hp), metre = Math.min(...living.map(f => actors[f.id].size));
    const plateW = Math.round(Math.min(96, Math.max(46, metre * 2 - 6))), banner = this.bannerBox();
    for (const f of living) this.plate(actors[f.id], f, plateW, banner, wall);
    if (!c && this.queued) for (const f of living) {
      const mine = this.queued.filter(q => q.owner === f.id);
      if (mine.length) this.queueIcons(actors[f.id], mine);
    }
    if (!c) this.hintFx();
    if (c && c.first && c.card && time < c.reveal + .15) this.reveal(c, time);
    if (c && strike) this.attackFx(c, time, contact);
    if (c?.type === 'counter' && c.landed) this.impactLines(actors[c.targetId], c, contact);
    if (c?.healed && units[c.attackerId]?.hero === 'char_healer') this.beam(actors[c.attackerId], actors[c.targetId], clamp(time / c.length));
    this.effects(dt);
    if (this.slow > .01) this.vignette(this.slow);
    this.floatText(dt);
  }
  // One fighter per frame: lane, eased dash, backflip arc and hit recoil,
  // then the pose, afterimages, ribbons, shots, props and shader flash.
  fighter(f, c, time, dt, d, owner, anchor, mel, rng, body = null) {
    const actor = this.actors[f.id], direction = f.side ? -1 : 1, own = owner?.id === f.id, rig = actor.mesh;
    // v9: the playing hero's signature body move, and a parrying hero's
    // counter-lunge at the fighter who struck them.
    const sig = own && body ? body : null;
    const counter = c?.type === 'counter' && c.attackerId === f.id ? Math.sin(Math.PI * clamp(time / Math.max(.01, c.length))) : 0;
    const melee = own && c.melee ? mel : null, ranged = own && !c.melee ? rng : null, casting = own && c.stage === 'cast';
    const step = melee ? melee.travel : 0;
    const brace = c?.braced?.has(f.id) ? Math.sin(clamp(time / c.length) * Math.PI) : 0;
    const recoil = recoilCurve(this.clock - actor.hitAt);
    actor.fallen = f.hp ? 0 : Math.min(1, actor.fallen + dt * 3.4);
    actor.kneel = mix(actor.kneel, f.ticks ? 1 : 0, clamp(dt * 7));
    const fall = smooth(actor.fallen);
    actor.x = mix(actor.x, laneX(f), clamp(dt * 12));
    actor.z = mix(actor.z, laneZ(f), clamp(dt * 12));
    const front = step && anchor ? laneX(anchor) - direction * (f.part ? 1.7 : 1.25) : actor.x;
    // A vanish move reappears behind the target to strike from the far side.
    const goal = sig?.behind && anchor ? mix(front, laneX(anchor) + direction * 1.15, sig.behind) : front;
    const lane = mix(actor.x, goal, step) - direction * recoil * (actor.hitPower ? .2 : .11) + direction * .45 * counter;
    const z = mix(actor.z, step && anchor ? laneZ(anchor) + .55 : actor.z, step);
    // Orthographic assist on X: cancel depth parallax between staggered
    // lanes, retaining the perspective pitch, scale and actual lane depth.
    const x = lane - (lane - this.focus) * z * Math.cos(pitch) / d;
    const hop = (melee && melee.flip >= 0 ? Math.sin(Math.PI * melee.flip) * (rig?.recipe.acrobat ? .85 : .28) : 0) + (sig?.hop || 0);
    const scale = f.part ? 1.08 : (this.match.boss && f.side && !f.origin ? 1.16 : 1) * (f.hero === 'tnk' ? 1.04 : 1);
    actor.location.set(x, hop * .6 + .1 + (sig?.lift || 0), z).project(this.camera);
    actor.px = (.5 + actor.location.x * .5) * this.w;
    actor.py = (.5 - actor.location.y * .5) * this.h;
    actor.size = this.h / (span * (d - z)) * scale;
    actor.bob = .03 * Math.sin(this.clock * 2.3 + f.id * 1.7);
    actor.squash = clamp(1 - (this.clock - actor.hitAt) / PACE.flash);
    if (!rig) {
      const attack = Math.max(ranged?.draw || 0, melee && melee.swing >= 0 ? Math.sin(melee.swing * Math.PI) : 0);
      return this.flatActor(actor, f, fall, actor.kneel * .42, attack, recoil);
    }
    const speed = dt > 0 ? (lane - actor.lastX) / dt * direction : 0;
    actor.lastX = lane;
    const run = melee && melee.flip < 0 && step > 0 && step < 1 ? clamp(Math.sin(Math.PI * step) * 1.6) : 0;
    rig.root.position.set(x, 0, z);
    rig.root.scale.set(direction * scale * MODEL, scale * MODEL, scale * MODEL);
    rig.root.rotation.set(0, -direction * (f.part ? .16 : TURN), direction * fall * 1.47);
    if (sig) {
      rig.root.position.y += sig.lift;
      rig.root.position.z += sig.strafe;
      rig.root.rotation.y += sig.spin + Math.PI * sig.behind;
      rig.root.rotation.z -= direction * sig.tilt;
    }
    if (counter) rig.root.rotation.z -= direction * .3 * counter;
    const hidden = Boolean(sig && sig.hide > .5);
    rig.mesh.visible = rig.outline.visible = fall < 1 && !hidden;
    rig.shade.visible = rig.ring.visible = !fall && !hidden;
    const aim = ranged && strikes.has(c.type) ? ranged : null;
    pose(rig, { t: this.clock, seed: f.id * 1.7, crouch: Math.max(melee?.crouch || 0, sig?.crouch || 0), run, stride: step * Math.abs(goal - actor.x) * 2.4,
      swing: melee ? melee.swing : -1, flip: sig && sig.flip >= 0 ? sig.flip : melee ? melee.flip : -1, hop, draw: aim?.draw || 0, fire: aim ? aim.fire : -1, shot: c?.shot || 0,
      cast: casting ? rng.draw : 0, recoil, heavyHit: actor.hitPower, brace: Math.max(brace, sig?.brace || 0), kneel: Math.max(actor.kneel, sig?.kneel || 0), fall, speed }, dt);
    this.trails(actor, rig, melee, run);
    if (aim) this.shots(actor, rig, f, c, aim);
    this.props(actor, rig, f, c, aim, casting);
    const u = rig.material.userData.uniforms;
    u.uFlash.value = clamp(1 - (this.clock - actor.hitAt) / (actor.hitPower ? .2 : PACE.flash)) * (actor.hitPower ? .85 : .65);
    u.uPulse.value = Math.max(aim?.draw || 0, casting ? 1 : 0) * (rig.recipe.caster ? 1.2 : .35);
  }
  // Glowing blade ribbons during the swing; afterimages on the dash and flip.
  trails(actor, rig, melee, run) {
    const active = melee && (melee.swing >= 0 || (melee.flip >= 0 && melee.flip < .15));
    rig.trails.forEach((t, i) => {
      if (active) actor.ribbons[i].push(world(t.base, tmp), world(t.tip, tmp2), this.clock);
      actor.ribbons[i].update(this.clock);
    });
    const h = actor.history, moving = melee && (run > .05 || melee.flip >= 0);
    h.unshift(rig.root.position.clone());
    if (h.length > 13) h.pop();
    rig.ghosts.forEach((g, i) => {
      const past = h[(i + 1) * 2];
      g.visible = Boolean(moving && past && past.distanceTo(h[0]) > .08);
      if (g.visible) g.position.set(past.x - h[0].x, 0, past.z - h[0].z);
    });
  }
  // Release a projectile on the clip's exact timing, with a muzzle burst.
  shots(actor, rig, f, c, aim) {
    if (aim.fire < 0 || c.fired) return;
    c.fired = true;
    const [kind, arc] = f.part ? ['shell', .3] : SHOTS[f.hero] || ['orb', .2];
    const muzzle = rig.muzzles[(c.shot || 0) % rig.muzzles.length];
    if (!muzzle) return;
    const sig = c.card && signatureOf(c.card);
    // v9: a sky arrow goes up instead (releaseFx); its rain does the hitting.
    if (sig?.release.includes('skyArrow') && c.stage === 'lead') return;
    let from = world(muzzle).clone();
    const foe = this.actors[c.targetId]?.mesh;
    const to = foe ? world(foe.chest).clone() : from.clone().add(new T.Vector3(f.side ? -4 : 4, 0, 0));
    if (c.type === 'miss') to.y += .75;
    const shot = { kind, from, to, dur: flightOf(c), elapsed: aim.fire, arc, color: actor.trail, trail: actor.trail };
    if (sig?.release.includes('spiral')) Object.assign(shot, { color: sig.color, trail: sig.color, spiral: 0xffffff, big: 1.3 });
    if (sig?.release.includes('flame')) Object.assign(shot, { color: 0xffa04a, trail: 0xff5a1a, big: 1.5 });
    // A meteor falls from the sky onto the target instead of leaving the staff.
    if (sig?.impact.includes('meteor') && c.stage === 'lead') {
      from = to.clone().add(new T.Vector3(f.side ? 2.5 : -2.5, 8, 0));
      Object.assign(shot, { kind: 'orb', from, arc: 0, color: 0xffb04a, trail: 0xff5a1a, big: 3.2 });
    }
    this.vfx.shoot(shot);
    if (kind === 'bullet' || kind === 'shell') this.vfx.burst(from, 0xfff1b0, 12, { speed: 2.6, life: .14, size: .1 });
    else this.vfx.burst(from, actor.trail, 7, { speed: 1.4, life: .22, size: .08 });
  }
  // Bowstring and nocked arrow, the sniper's laser sight, caster motes.
  props(actor, rig, f, c, aim, casting) {
    if (rig.string) {
      const top = world(rig.bow.top).clone(), bottom = world(rig.bow.bottom).clone(), rest = world(rig.bow.rest).clone();
      const drawn = aim && aim.fire < 0 ? aim.draw : 0, twang = aim && aim.fire >= 0 && aim.fire < .15 ? Math.sin(aim.fire * 90) * (1 - aim.fire / .15) * .03 : 0;
      const nock = drawn > 0 ? rest.clone().lerp(world(rig.bones.gripR), drawn) : rest.clone().addScaledVector(tmp.subVectors(top, bottom).cross(this.camera.up).normalize(), twang);
      const p = rig.string.geometry.attributes.position;
      p.setXYZ(0, top.x, top.y, top.z); p.setXYZ(1, nock.x, nock.y, nock.z); p.setXYZ(2, bottom.x, bottom.y, bottom.z);
      p.needsUpdate = true;
      rig.string.visible = rig.mesh.visible;
      if (!actor.nocked) { actor.nocked = projectileMesh('arrow', actor.trail); this.scene.add(actor.nocked); }
      actor.nocked.visible = drawn > .15 && rig.mesh.visible;
      if (actor.nocked.visible) {
        const dir = world(rig.muzzles.at(-1)).clone().sub(nock).normalize();
        actor.nocked.position.copy(nock).addScaledVector(dir, .44);
        actor.nocked.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir);
      }
    }
    if (rig.laser) {
      const foe = aim && aim.fire < 0 && aim.draw > .4 && this.actors[c.targetId]?.mesh;
      this.vfx.laser(f.id, foe ? world(rig.laser).clone() : tmp, foe ? world(foe.chest).clone() : tmp, rig.team.glow, foe ? (aim.draw - .4) / .6 : 0);
    }
    if (rig.recipe.caster && ((aim?.draw || 0) > .05 || casting) && Math.random() < .7) {
      this.vfx.burst(world(rig.muzzles[0]), actor.trail, 1, { speed: .5, up: .6, life: .5, size: .07 });
    }
  }
  // Drag preview while a card is lifted: a ring under its owner and dashed
  // arcs to the targets its rule picks right now (green for allies).
  // v7 drag preview. Lifting a card rings its hero; hovering the hero adds an
  // arc to every target coloured by matchup (green strong, red weak, gold
  // neutral, cyan for allies) with the forecast HP or LETHAL!.
  preview(owner, forecast = null) { this.hint = owner == null ? null : { owner, forecast }; }
  hintFx() {
    const h = this.hint, g = this.ctx, a = h && this.actors[h.owner], self = a && this.units[h.owner];
    if (!a || !self) return;
    const pulse = .5 + .5 * Math.sin(this.clock * 7), f = h.forecast;
    g.save();
    g.strokeStyle = '#ffe38a'; g.lineWidth = 3; g.shadowColor = '#ffd25c'; g.shadowBlur = 14;
    g.beginPath(); g.ellipse(a.px, a.py, a.size * (.8 + .12 * pulse), a.size * .24, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
    if (!f) return;
    if (f.invalid) return this.tag(a.px, (a.plateTop ?? a.py - a.size * 3.2) - 14, f.invalid, '#ff8f8f');
    const from = { x: a.px, y: a.py - a.size * 1.75 };
    for (const line of f.lines) {
      const t = this.actors[line.id], unit = this.units[line.id];
      if (!t || !unit) continue;
      const ally = unit.side === self.side, color = line.hit && !ally ? ARC_COLORS[line.matchup] || ARC_COLORS.neutral : ARC_COLORS.ally;
      const to = { x: t.px, y: t.py - t.size * 1.75 };
      if (t !== a) {
        const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - Math.max(30, Math.abs(to.x - from.x) * .28) };
        g.save(); g.strokeStyle = g.fillStyle = g.shadowColor = color; g.shadowBlur = 12; g.lineWidth = 3.5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo(mid.x, mid.y, to.x, to.y); g.stroke();
        const ang = Math.atan2(to.y - mid.y, to.x - mid.x), s = 11;
        g.beginPath(); g.moveTo(to.x, to.y); g.lineTo(to.x - s * Math.cos(ang - .45), to.y - s * Math.sin(ang - .45));
        g.lineTo(to.x - s * Math.cos(ang + .45), to.y - s * Math.sin(ang + .45)); g.closePath(); g.fill();
        g.restore();
        if (line.hit && !ally) this.tag((from.x + 2 * mid.x + to.x) / 4, (from.y + 2 * mid.y + to.y) / 4 - 4,
          { strong: 'STRONG +38%', weak: 'WEAK −32%' }[line.matchup] || 'NEUTRAL', color, 10);
      }
      const parts = [];
      if (line.hit) parts.push(line.lethal ? 'LETHAL!' : `${line.before} → ${line.after} HP`);
      if (line.healed) parts.push(`+${line.healed} HP`);
      if (line.shield) parts.push(`+${line.shield} shield`);
      const y = (t.plateTop ?? t.py - t.size * 3.2) - (this.queued?.some(q => q.owner === line.id) ? 35 : 9);
      this.tag(t.px, y, (f.random && line.hit ? '≈ ' : '') + parts.join(' · '), line.lethal ? '#ffd25c' : color, line.lethal ? 14 : 12, line.lethal);
    }
  }
  // Pill label on the effects canvas, kept on screen.
  tag(x, y, text, color, size = 12, loud = false) {
    const g = this.ctx;
    g.save(); g.font = `900 ${size}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(text).width + 14, h = size + 9, left = Math.min(this.w - w - 3, Math.max(3, x - w / 2)), top = Math.max(3, y - h / 2);
    g.fillStyle = loud ? '#3a0d12f0' : '#081224eb'; g.strokeStyle = color; g.lineWidth = loud ? 2 : 1.5;
    box(g, left, top, w, h, h / 2); g.fill(); g.stroke();
    g.fillStyle = loud ? '#ffe28a' : color; g.fillText(text, left + w / 2, top + h / 2 + .5);
    g.restore();
  }
  // Card banner above the attacker plus target lines, before it moves.
  reveal(c, time) {
    const g = this.ctx, a = this.actors[c.actor ?? c.attackerId], owner = this.units[c.actor ?? c.attackerId];
    if (!a || !owner) return;
    const alpha = Math.min(clamp(time / .12), clamp((c.reveal + .15 - time) / .15));
    const color = rarityColor[c.rarity] || '#fff';
    const name = BY_ID[c.card].name, size = Math.max(12, Math.min(17, this.w * .034));
    g.save();
    g.globalAlpha = alpha;
    const tint = owner.side ? '#ff9a6a' : '#7cf4ff';
    const goals = (c.targets.length ? c.targets : [c.targetId]).map(id => this.actors[id]).filter(Boolean);
    g.setLineDash([7, 6]);
    g.lineDashOffset = -time * 60;
    g.strokeStyle = tint; g.lineWidth = 2; g.shadowColor = tint; g.shadowBlur = 8;
    for (const t of goals) {
      if (t === a) continue;
      g.beginPath(); g.moveTo(a.px, a.py - a.size * 1.35); g.lineTo(t.px, t.py - t.size * 1.35); g.stroke();
      g.beginPath(); g.arc(t.px, t.py - t.size * 1.35, Math.max(6, t.size * .28), 0, Math.PI * 2); g.stroke();
    }
    g.setLineDash([]);
    g.font = `850 ${size}px system-ui`;
    const label = BY_ID[c.card].cost + '  ' + name;
    const width = g.measureText(label).width + 26, height = size + 16;
    const left = Math.min(this.w - width - 4, Math.max(4, a.px - width / 2));
    const top = Math.max(this.match.boss ? 54 : 36, (a.plateTop ?? a.py - a.size * 3.55) - height - 5 - (1 - alpha) * 10);
    g.shadowColor = color; g.shadowBlur = 16;
    g.fillStyle = '#0a1426ee';
    g.beginPath();
    if (g.roundRect) g.roundRect(left, top, width, height, 8); else g.rect(left, top, width, height);
    g.fill();
    g.lineWidth = 2.5; g.strokeStyle = color; g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = color;
    g.beginPath(); g.arc(left + 14, top + height / 2, size * .55, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0a1120'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(BY_ID[c.card].cost, left + 14, top + height / 2 + 1);
    g.fillStyle = '#fff3d9'; g.textAlign = 'left';
    g.fillText(name, left + 24 + size * .2, top + height / 2 + 1);
    g.restore();
  }
  attackFx(c, time, contact) {
    const g = this.ctx, a = this.actors[c.attackerId], t = this.actors[c.targetId], owner = this.units[c.attackerId];
    if (!a || !t || !owner) return;
    // WebGL draws projectiles, ribbons and sparks in the scene itself.
    if (this.gpu) {
      if (c.landed && c.type !== 'miss') this.impactLines(t, c, contact);
      return;
    }
    const comet = !owner.side && this.skins.trail;
    const color = owner.hero === 'char_healer' ? '#ffec72' : owner.side ? '#ffab56' : comet ? '#ff98ff' : '#79efff';
    const direction = owner.side ? -1 : 1, x = t.px, y = t.py - 1.32 * t.size;
    if (owner.range === 'Ranged') {
      const travel = flightOf(c);
      const start = c.impact - travel, k = (time - start) / travel;
      if (casters.has(owner.hero) && c.stage === 'lead' && time >= c.reveal && time < c.impact) {
        // Arcane circle while the staff charges.
        const charge = clamp((time - c.reveal) / PACE.draw);
        g.save(); g.strokeStyle = owner.hero === 'char_healer' ? '#ffe27a' : '#d59bff'; g.lineWidth = 2;
        g.shadowColor = g.strokeStyle; g.shadowBlur = 12; g.globalAlpha = .4 + .6 * charge;
        g.beginPath(); g.ellipse(a.px, a.py, a.size * (.5 + .45 * charge), a.size * .18 * (1 + charge), 0, 0, Math.PI * 2); g.stroke();
        for (let i = 0; i < 6; i++) {
          const r = i / 6 * Math.PI * 2 + this.clock * 3;
          g.fillStyle = g.strokeStyle;
          g.fillRect(a.px + Math.cos(r) * a.size * .8 * charge - 2, a.py - a.size * (1.1 + Math.sin(r) * .4) - 2, 4, 4);
        }
        g.restore();
      }
      const muzzleX = a.px + a.size * direction * .98, muzzleY = a.py - 1.54 * a.size;
      if (k >= 0 && k <= 1) {
        const archer = owner.hero === 'arc';
        const lift = archer ? Math.sin(k * Math.PI) * Math.abs(x - muzzleX) * .22 : 0;
        const tipX = mix(muzzleX, x, k), tipY = mix(muzzleY, y, k) - lift;
        const tail = Math.max(0, k - (guns.has(owner.hero) ? .35 : .2));
        g.save(); g.shadowColor = color; g.shadowBlur = 10; g.strokeStyle = color; g.lineWidth = guns.has(owner.hero) ? 2 : 3;
        g.beginPath(); g.moveTo(mix(muzzleX, x, tail), mix(muzzleY, y, tail) - (archer ? Math.sin(tail * Math.PI) * Math.abs(x - muzzleX) * .22 : 0));
        g.lineTo(tipX, tipY); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(tipX, tipY, casters.has(owner.hero) ? 7 : 3, 0, Math.PI * 2); g.fill(); g.restore();
      }
      if (guns.has(owner.hero) && k >= 0 && k < .28) {
        // Muzzle flash on the first frames of the shot.
        g.save(); g.fillStyle = '#fff4b0'; g.shadowColor = '#ffb347'; g.shadowBlur = 16; g.globalAlpha = 1 - k / .28;
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i / 10 * Math.PI * 2, len = (i % 2 ? .18 : .42) * a.size;
          g.lineTo(muzzleX + Math.cos(r) * len, muzzleY + Math.sin(r) * len);
        }
        g.fill(); g.restore();
      }
    } else if (time > c.impact - .2 && time < c.impact + .2) {
      // Weapon trail across the strike.
      const k = clamp((time - c.impact + .2) / .4);
      g.save(); g.translate(a.px, a.py - a.size * 1.3); g.scale(direction, 1);
      g.shadowColor = color; g.shadowBlur = 12;
      g.beginPath(); g.arc(0, 0, a.size * 1.38, -1.54, -1.54 + k * 2.4);
      g.lineWidth = Math.max(2, .087 * a.size); g.strokeStyle = color; g.stroke(); g.restore();
    }
    if (c.landed && c.type !== 'miss') this.impactLines(t, c, contact);
  }
  impactLines(t, c, contact) {
    const g = this.ctx, x = t.px, y = t.py - 1.32 * t.size;
    g.save(); g.globalAlpha = 1 - contact;
    if (c.isCrit || c.isKilled) { g.fillStyle = '#fff0bd35'; g.fillRect(0, 0, this.w, this.h); }
    g.strokeStyle = c.isCrit ? '#ffcd4d' : '#fff'; g.lineWidth = c.isCrit || c.isKilled ? 3 : 2;
    g.beginPath();
    for (let i = 0; i < 15; i++) {
      const angle = i * 2.39, dist = t.size * (.55 + i % 3 * .28) * (.55 + contact);
      const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
      g.moveTo(x + dx * contact, y + dy * contact); g.lineTo(x + dx, y + dy);
    }
    g.stroke(); g.restore();
  }
  // Hit flash, shield shards and slow-motion shockwave rings.
  effects(dt) {
    const g = this.ctx;
    for (const f of this.flashes) {
      const t = this.actors[f.id], k = 1 - f.age / PACE.flash;
      if (k <= 0) continue;
      const radius = t.size * (f.strong ? 1.9 : 1.3);
      const glow = g.createRadialGradient(t.px, t.py - t.size * 1.2, 0, t.px, t.py - t.size * 1.2, radius);
      glow.addColorStop(0, `rgba(255,255,255,${.85 * k})`); glow.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = glow; g.fillRect(t.px - radius, t.py - t.size * 1.2 - radius, radius * 2, radius * 2);
      f.age += dt;
    }
    this.flashes = this.flashes.filter(f => f.age < PACE.flash);
    for (const s of this.shards) {
      const t = this.actors[s.id];
      s.age += dt;
      const k = s.age / .7, px = t.px + s.vx * t.size * s.age * 1.6, py = t.py - t.size * 1.3 + (s.vy * s.age + 1.6 * s.age * s.age) * t.size;
      g.save(); g.globalAlpha = clamp(1 - k); g.translate(px, py); g.rotate(s.spin + s.age * 9);
      g.fillStyle = s.spin % 3 ? '#9fdcff' : '#e8fbff'; g.shadowColor = '#7fd3ff'; g.shadowBlur = 8;
      g.beginPath(); g.moveTo(0, -t.size * .13); g.lineTo(t.size * .07, 0); g.lineTo(0, t.size * .1); g.lineTo(-t.size * .06, 0); g.fill();
      g.restore();
    }
    this.shards = this.shards.filter(s => s.age < .7);
    for (const r of this.rings) {
      const t = this.actors[r.id];
      r.age += dt;
      const k = clamp(r.age / .6);
      g.save(); g.globalAlpha = 1 - k; g.strokeStyle = r.color; g.shadowColor = r.color; g.shadowBlur = 18;
      g.lineWidth = Math.max(2, t.size * .12 * (1 - k));
      g.beginPath(); g.ellipse(t.px, t.py - t.size * 1.2, t.size * (.4 + 2.6 * k), t.size * (.3 + 1.7 * k), 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    this.rings = this.rings.filter(r => r.age < .6);
  }
  vignette(k) {
    const g = this.ctx, { w, h } = this;
    const shade = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .28, w / 2, h / 2, Math.hypot(w, h) * .62);
    shade.addColorStop(0, 'rgba(4,6,16,0)'); shade.addColorStop(1, `rgba(4,6,16,${.72 * k})`);
    g.fillStyle = shade; g.fillRect(0, 0, w, h);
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
    const { ctx: g } = this, { px, py, size, img, bob, squash } = actor;
    g.save();
    g.translate(px, py);
    g.scale(size * (1 + .1 * squash), size * (1 - .12 * squash));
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
  // v7 overhead plate: combat class badge, Current / Max HP, a bar coloured
  // by HP (green, amber, red), the shield counter and the Speed badge.
  // A plate under the stage title banner drops below it, with room for the
  // queued icons while planning, easing so a panning camera never snaps it.
  plate(a, f, width, banner = null, dt = 0) {
    const { px, py, size } = a, { ctx: g } = this, compact = width < 74, h = compact ? 31 : 37;
    const left = Math.min(this.w - width - 2, Math.max(2, px - width / 2)), pct = Math.max(0, f.hp / f.maxHp);
    let floor = this.match.boss ? 51 : 33;
    if (banner && left < banner.right + 3 && left + width > banner.left - 3) floor = Math.max(floor, banner.bottom + 3 + (this.queued ? 23 : 0));
    a.floor = a.floor == null || !dt ? floor : mix(a.floor, floor, clamp(dt * 10));
    const top = Math.max(a.floor, py - size * (f.ticks ? 2.55 : f.part ? 3.7 : 3.08) - h);
    a.plateTop = top;
    g.save();
    g.fillStyle = '#081224e8'; g.strokeStyle = f.ticks ? '#ffb23c' : f.side ? rival : player; g.lineWidth = 1.5;
    box(g, left, top, width, h, 5); g.fill(); g.stroke();
    const [letter, color] = CLASS_BADGE[f.role] || CLASS_BADGE.Vanguard, br = compact ? 5 : 6.5, row1 = top + (compact ? 8.5 : 10);
    g.fillStyle = color; g.beginPath(); g.arc(left + 3.5 + br, row1, br, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0a1120'; g.font = `900 ${br * 1.5}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letter, left + 3.5 + br, row1 + .5);
    const hp = `${f.hp}/${f.maxHp}`;
    fit(g, hp, width - br * 2 - 10, compact ? 10 : 12);
    g.fillStyle = '#fff6e2'; g.textAlign = 'right'; g.fillText(hp, left + width - 4, row1 + .5);
    const by = top + (compact ? 15.5 : 18.5), bw = width - 8, bh = compact ? 4 : 5;
    g.fillStyle = '#050e20'; g.fillRect(left + 4, by, bw, bh);
    g.fillStyle = f.ticks ? '#ffbc49' : pct > .6 ? '#5ee27f' : pct > .3 ? '#ffc94a' : '#ff5a5f';
    g.fillRect(left + 4, by, bw * pct, bh);
    if (f.ticks) { g.fillStyle = '#2a1206'; for (let i = 0; i < f.ticks; i++) g.fillRect(left + 5 + i * 6, by + 1, 4, bh - 2); }
    const row3 = top + h - (compact ? 6.5 : 8), s = compact ? 8.5 : 10, speed = String(Math.round(effectiveSpeed(f)));
    shieldIcon(g, left + 4, row3 - s * .55, s * 1.05, f.shield > 0 ? '#8fd8ff' : '#56667c');
    g.font = `800 ${s}px system-ui`; g.textAlign = 'left';
    g.fillStyle = f.shield > 0 ? '#c6ecff' : '#7d8ca0'; g.fillText(f.shield > 0 ? `+${f.shield}` : '0', left + 6 + s, row3);
    g.textAlign = 'right'; g.fillStyle = '#ffe9a8'; g.fillText(speed, left + width - 4, row3);
    boltIcon(g, left + width - 5.5 - g.measureText(speed).width - s * .85, row3 - s * .55, s * 1.05, '#ffd35c');
    g.restore();
    this.aura(a, f);
  }
  // Floating icons above a hero for each card queued on them this round.
  queueIcons(a, items) {
    const g = this.ctx, w = 15, h = 19, gap = 3, rarity = { Common: '#a8b8ca', Unique: '#54daa4', Rare: '#5b9cff', Majestic: '#ff6672' };
    let x = a.px - (items.length * w + (items.length - 1) * gap) / 2;
    const y = Math.max(4, (a.plateTop ?? a.py - a.size * 3.4) - h - 4 + Math.sin(this.clock * 3) * 1.5);
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 10px system-ui';
    for (const it of items) {
      g.fillStyle = '#0a1426f2'; g.strokeStyle = rarity[it.rarity] || '#fff'; g.lineWidth = 1.6; g.shadowColor = g.strokeStyle; g.shadowBlur = 6;
      box(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.shadowBlur = 0; g.fillStyle = '#fff3d9'; g.fillText(it.cost, x + w / 2, y + h / 2 + .5);
      x += w + gap;
    }
    g.restore();
  }
  // The stage title banner (#match, set by the UI) in canvas coordinates.
  bannerBox() {
    const el = this.banner;
    if (!el?.isConnected || !el.offsetWidth) return null;
    const b = el.getBoundingClientRect(), r = this.host.getBoundingClientRect();
    return { left: b.left - r.left, right: b.right - r.left, bottom: b.bottom - r.top };
  }
  // Viewport box around a hero for drag-and-drop: feet to just above the plate.
  hitBox(id) {
    const a = this.actors?.[id];
    if (!a || a.px == null || !this.units[id]?.hp) return null;
    const r = this.host.getBoundingClientRect(), w = Math.max(64, a.size * 1.8), top = Math.min(a.plateTop ?? Infinity, a.py - a.size * 3.2);
    return { left: r.left + a.px - w / 2, right: r.left + a.px + w / 2, top: r.top + top, bottom: r.top + a.py + Math.max(12, a.size * .4) };
  }
  // Shield bubble, status ring and Last Stand embers on the model itself.
  aura(a, f) {
    const { px, py, size } = a, { ctx: g } = this, tint = f.side ? rival : player;
    if (f.shield > 0) {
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
        for (let i = 0; i < 18; i++) {
          const n = (this.clock * 1.6 + i * .16) % 1;
          g.fillRect(px + Math.cos(i * 5) * .63 * size, py - size * n * 1.73, 2, (1 - n) * 11);
        }
      }
    }
  }
  beam(a, t, p) {
    const g = this.ctx, sourceY = a.py - a.size * 2.6, targetY = t.py - t.size * 1.4;
    g.save(); g.globalAlpha = Math.sin(p * Math.PI);
    g.shadowColor = '#1bffaf'; g.shadowBlur = 14;
    g.beginPath(); g.moveTo(a.px, sourceY);
    g.quadraticCurveTo((a.px + t.px) * .5, Math.min(sourceY, targetY) - t.size * .85, t.px, targetY);
    g.strokeStyle = '#5cffab'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#fff2a7'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 7; i++) {
      const k = (p + i * .19) % 1;
      const x = t.px + Math.sin(i * 17) * .82 * t.size, y = t.py - (k * 2 + .2) * t.size;
      g.fillStyle = i % 2 ? '#fff195' : '#7affca';
      g.fillRect(x - 4, y - 1, 8, 2); g.fillRect(x - 1, y - 4, 2, 8);
    }
    g.restore();
  }
  // Bold numbers rise for about a second and fade, readable at 1.0×.
  floatText(dt) {
    const { ctx: g, w } = this;
    const rows = [];
    for (const n of this.notes) {
      const a = this.actors[n.id];
      n.age += dt;
      const size = Math.max(14, Math.min(24, w * .042)) * (n.large ? 1.28 : n.small ? .62 : 1);
      g.font = `900 ${size}px system-ui`;
      const pad = g.measureText(n.text).width * .5 + 4;
      const x = Math.min(w - pad, Math.max(pad, a.px));
      rows[n.id] = (rows[n.id] || 0) + 1;
      const y = Math.max(size, a.py - a.size * 1.99 - n.age * 38 - (rows[n.id] - 1) * size * 1.27);
      g.save(); g.textAlign = 'center'; g.globalAlpha = clamp((1.15 - n.age) / .35);
      g.strokeStyle = '#081024'; g.lineWidth = 4; g.lineJoin = 'round';
      g.strokeText(n.text, x, y); g.fillStyle = n.color; g.fillText(n.text, x, y); g.restore();
    }
    this.notes = this.notes.filter(n => n.age < 1.15);
  }
}

export function actionLabel(c) {
  if (c.braced) return 'Shields up';
  return c.label || BY_ID[c.cardId]?.name || 'Last Stand';
}
