// CombatAnimator: wall-clock pacing for one resolved round. resolveRound
// already fixed every roll, so playback only decides how long each beat
// lasts. Times are seconds at 1.0x; the stage multiplies by battle speed.
import { BY_ID } from './cards.js';

// v5 kinematics: melee is anticipation crouch → eased dash → swing → backflip
// home; ranged is draw/aim/lift → projectile flight → target recoil.
export const PACE = Object.freeze({
  reveal: .65,     // card banner and target line above the attacker (v4)
  crouch: .12,     // melee anticipation crouch
  dash: .32,       // ease-out sprint with afterimages, cubic-bezier(0.22, 1, 0.36, 1)
  swing: .24,      // slash or thrust with the glowing arc ribbon
  contact: .45,    // share of the swing before the weapon connects
  flip: .3,        // acrobatic backflip or heavy backstep to the lane
  draw: .28,       // bow draw, pistol and rifle aim, or staff channel lift
  flight: .26,     // projectile travel with trail particles
  recoil: .18,     // the struck fighter leans back and recovers
  cast: .45,       // channel for a card without an attack
  flash: .15,      // white hit flash inside the recoil
  breathe: .35,    // pause before the next card play (v4)
  burst: .3,       // each further strike or shot of a multi-hit card
  spread: .12,     // the next target of the same area card
  react: .15,      // a heal, counter or effect that follows a strike
  gap: .18,        // hold after a hit that is not the play's last beat
  shields: .7,     // the shared lock-in shield beat
  tick: .55,       // cleanup damage, regeneration and collapses
});
// Lead strike from the end of the card banner to contact.
export const MELEE_LEAD = PACE.crouch + PACE.dash + PACE.swing * PACE.contact;
export const RANGED_LEAD = PACE.draw + PACE.flight;
// v7 camera: a 1.25× dolly while a strike plays out; Majestic leads, the
// first super-effective (×1.38) hit of a play, big crits and knockouts get a
// 150 ms hit-stop inside 0.65 s of 0.35× motion with a tighter 1.4× zoom.
export const SLOW_MO = Object.freeze({ rate: .35, wall: .65, zoom: 1.4, hitstop: .15, crit: 150 });
export const EXEC_ZOOM = 1.25;
// v9: a Majestic signature move punches the camera in to 1.35× while it plays.
export const MAJESTIC_ZOOM = 1.35;
export const SPEEDS = Object.freeze([1, 1.5]);
// v7 card deal: milliseconds, wall clock (battle speed does not apply).
export const DEAL = Object.freeze({ duration: 380, stagger: 90, scale: .35 });

// CSS-style cubic-bezier easing, solved for x with Newton steps.
export function bezier(x1, y1, x2, y2) {
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (a, b, t) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - (at(x1, x2, t) - x) / d));
    }
    return at(y1, y2, t);
  };
}
export const dashEase = bezier(.22, 1, .36, 1);
const clamp01 = n => Math.min(1, Math.max(0, n));
export const smooth = n => clamp01(n) ** 2 * (3 - 2 * clamp01(n));

const strikes = new Set(['hit', 'miss']);
const blows = new Set(['hit', 'counter']);

// A Majestic play or a super-effective strike gets one slow-motion beat on
// its first qualifying hit; big crits and knockouts by a strike or counter
// get their own.
export function cinematic(e, lead = true) {
  if (!blows.has(e.type)) return false;
  return Boolean((lead && e.type === 'hit' && (BY_ID[e.cardId]?.rarity === 'Majestic' || e.matchup === 'strong'))
    || (e.isCrit && e.damage >= SLOW_MO.crit) || e.isKilled);
}

// 1.1 s of wall time at 0.35×: as much as possible before the impact, the
// rest (for quick follow-up hits) right after the hit-stop.
function slowWindow(impact) {
  const scene = SLOW_MO.rate * SLOW_MO.wall, from = Math.max(0, impact - scene);
  return { from, to: impact, after: scene - (impact - from) };
}

function clip(e, fields) {
  const c = { ...e, ...fields };
  c.length = c.impact + c.tail;
  c.slow = c.cinematic ? slowWindow(c.impact) : null;
  return c;
}

export function timeline(events) {
  const clips = [], shields = events.filter(e => e.type === 'shield');
  if (shields.length) {
    clips.push(clip(shields.at(-1), { braced: new Set(shields.map(e => e.targetId)), stage: 'shields',
      reveal: 0, motion: 0, impact: .17, tail: PACE.shields - .17, first: true, last: true }));
  }
  const rest = events.filter(e => e.type !== 'shield');
  for (let i = 0; i < rest.length;) {
    let j = i + 1;
    if (rest[i].play != null) while (j < rest.length && rest[j].play === rest[i].play) j++;
    const group = rest.slice(i, j);
    i = j;
    if (group[0].play == null) {
      // Cleanup beats: DoT, regeneration, Sudden Death, Phoenix and collapses.
      for (const e of group) clips.push(clip(e, { stage: 'tick', reveal: 0, motion: 0, impact: .12,
        tail: PACE.tick - .12, first: true, last: true, cinematic: false }));
      continue;
    }
    const lead = group.findIndex(e => strikes.has(e.type));
    const owner = lead >= 0 ? group[lead].attackerId : group[0].attackerId;
    const attacking = lead >= 0;
    const melee = attacking && group[0].units[owner]?.range === 'Melee';
    const anchor = attacking ? group[lead].targetId : group[0].targetId;
    const targets = [...new Set(group.filter(e => strikes.has(e.type)).map(e => e.targetId))];
    const card = BY_ID[group[0].cardId];
    let previous = null, slowed = false, shots = 0;
    group.forEach((e, k) => {
      const first = k === 0, last = k === group.length - 1, strike = strikes.has(e.type), shot = strike ? shots++ : shots;
      let motion, stage;
      if (k === lead) {
        motion = melee ? MELEE_LEAD : RANGED_LEAD;
        stage = 'lead';
      } else if (strike && k > lead) {
        motion = previous && previous.targetId !== e.targetId ? PACE.spread : PACE.burst;
        stage = 'follow';
      } else if (!attacking && first) {
        motion = PACE.cast;
        stage = 'cast';
      } else {
        motion = PACE.react;
        stage = lead < 0 || k > lead ? 'effect' : 'pre';
      }
      const reveal = first ? PACE.reveal : 0;
      // The play's last beat finishes the swing and flips home (melee) or
      // lets the target recoil (ranged and casts), then breathes.
      const finish = melee ? (strike ? PACE.swing * (1 - PACE.contact) : 0) + PACE.flip : PACE.recoil;
      const tail = last ? finish + PACE.breathe : PACE.gap;
      // v9: a Majestic play that never strikes (a heal, a shield, a revive)
      // still gets its slow-motion beat, on its first clip.
      const big = cinematic(e, !slowed) || (card?.rarity === 'Majestic' && !attacking && first && !slowed);
      if (big && !attacking) slowed = true;
      if (big && e.type === 'hit' && (card?.rarity === 'Majestic' || e.matchup === 'strong')) slowed = true;
      const ring = !big ? null : e.isKilled ? 'crimson' : 'gold';
      // A hit that soaked shield and left none broke it.
      const shatter = e.type === 'hit' && e.absorbed > 0 && e.units[e.targetId].shield === 0;
      clips.push(clip(e, { stage, first, last, reveal, motion, impact: reveal + motion, tail, melee, ranged: attacking && !melee, shot,
        actor: owner, anchor, targets, card: card?.id || null, rarity: card?.rarity || null, cinematic: big, ring, shatter }));
      if (strike || e.type === 'counter') previous = e;
    });
  }
  return clips;
}

// Map wall time inside a clip to scene time. A cinematic clip plays its last
// SLOW_MO.rate × SLOW_MO.wall seconds before impact at 0.35×, holds the
// impact frame for the hit-stop, then resumes at normal speed.
export function timeAt(c, wall) {
  if (!c.slow) return { time: wall, phase: phaseOf(c, wall) };
  const { from, to, after } = c.slow, rate = SLOW_MO.rate, stretched = (to - from) / rate;
  if (wall < from) return { time: wall, phase: phaseOf(c, wall) };
  if (wall < from + stretched) return { time: from + (wall - from) * rate, phase: 'slow' };
  let rest = wall - from - stretched;
  if (rest < SLOW_MO.hitstop) return { time: to, phase: 'hitstop' };
  rest -= SLOW_MO.hitstop;
  if (rest < after / rate) return { time: to + rest * rate, phase: 'slow' };
  const time = to + after + rest - after / rate;
  return { time, phase: phaseOf(c, time) };
}

export function phaseOf(c, time) {
  if (time < c.reveal) return 'reveal';
  if (time < c.impact) return 'approach';
  if (time < c.impact + PACE.recoil) return 'impact';
  return time < c.length ? 'settle' : 'idle';
}

// Attacker kinematics for one clip at scene time t. Pure, so tests can pin
// the beats: crouch 0→1, travel 0→1 toward the target, swing 0→1 (or −1),
// flip 0→1 on the way home (or −1).
export function meleeMotion(c, t) {
  const out = { crouch: 0, travel: 0, swing: -1, flip: -1 };
  if (!c?.melee || c.stage === 'pre') return out;
  const s0 = c.impact - PACE.swing * PACE.contact, s1 = s0 + PACE.swing, strike = strikes.has(c.type);
  if (c.stage === 'lead') {
    const d0 = c.reveal + PACE.crouch;
    if (t < c.reveal) return out;
    if (t < d0) { out.crouch = smooth((t - c.reveal) / PACE.crouch); return out; }
    out.crouch = 1 - smooth((t - d0) / (PACE.dash * .5));
    out.travel = t < s0 ? dashEase((t - d0) / PACE.dash) : 1;
  } else out.travel = 1;
  if (strike && t >= s0 && t <= s1) out.swing = (t - s0) / PACE.swing;
  const f0 = strike ? s1 : c.impact;
  if (c.last && t >= f0) {
    out.flip = clamp01((t - f0) / PACE.flip);
    out.travel = 1 - smooth(out.flip);
  }
  return out;
}
// draw 0→1 raises the bow, guns or staff; fire counts seconds since the
// shot left the weapon (or −1); the last beat lowers the weapon again.
export function rangedMotion(c, t) {
  const out = { draw: 0, fire: -1 };
  if (!c || c.melee || c.stage === 'pre' || c.stage === 'tick' || c.stage === 'shields') return out;
  const strike = strikes.has(c.type), flight = c.stage === 'lead' ? PACE.flight : Math.min(PACE.flight, c.motion);
  if (c.stage === 'lead' || c.stage === 'cast') {
    if (t < c.reveal) return out;
    out.draw = smooth((t - c.reveal) / PACE.draw);
  } else out.draw = 1;
  if (strike && t >= c.impact - flight) out.fire = t - (c.impact - flight);
  if (c.last) out.draw *= 1 - smooth((t - c.impact - PACE.recoil) / PACE.breathe);
  return out;
}
export const flightOf = c => c.stage === 'lead' ? PACE.flight : Math.min(PACE.flight, c.motion);
// The struck fighter leans back fast, then recovers within PACE.recoil.
export function recoilCurve(dt) {
  if (!(dt >= 0) || dt > PACE.recoil) return 0;
  const k = dt / PACE.recoil;
  return k < .3 ? smooth(k / .3) : 1 - smooth((k - .3) / .7);
}

export const wallLength = c => c.length + (c.slow ? SLOW_MO.rate * SLOW_MO.wall * (1 / SLOW_MO.rate - 1) + SLOW_MO.hitstop : 0);
export const roundLength = (clips, speed = 1) => clips.reduce((t, c) => t + wallLength(c), 0) / speed;

// Popup text for one landed beat: strikes shout, cleanup ticks do not.
export function popup(c) {
  if (c.type === 'miss') return 'MISS';
  if (c.healed) return `+${c.healed} HEAL`;
  if (!c.damage) return '';
  if (c.isCrit) return `CRIT! -${c.damage}`;
  return `-${c.damage}${blows.has(c.type) || c.type === 'guard' ? '!' : ''}`;
}
