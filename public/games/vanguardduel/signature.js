// v9 signature moves: every Unique and Majestic card plays its own move
// instead of the basic strike. A move has a body motion (leap, spiral dive,
// backflip, slam, brace, gun-kata spin, vanish, kneel, float, ascend, guard,
// strafe, smoke, channel, rally, lunge, shot) and effects at three moments:
// wind-up (while the card plays out), release (the swing starts or the shot
// leaves the weapon) and impact (the first beat lands). Majestic plays also
// get 0.35× slow motion and a 1.35× camera punch-in (animator.js).
import { BY_ID } from './cards.js';

export const MOVES = Object.freeze(['leap', 'spiral', 'backflip', 'slam', 'brace', 'spin', 'vanish', 'kneel', 'float', 'ascend',
  'guard', 'strafe', 'smoke', 'channel', 'rally', 'lunge', 'shot']);
export const EFFECTS = Object.freeze(['aura', 'smoke', 'charge', 'laser', 'runes', 'wind', 'beamSelf', 'skyArrow', 'muzzle', 'tracer',
  'shockRing', 'spiral', 'flame', 'crescent', 'shockwave', 'rain', 'vortex', 'spikes', 'dome', 'lightning', 'chain', 'meteor',
  'singularity', 'explosion', 'beamDown', 'motes', 'ignite', 'afterimages', 'spark', 'ring', 'shatterRing', 'drain', 'mist', 'bleed', 'poison']);

// id suffix → [move, colour, wind-up, release, impact]
const S = (move, color, windup = [], release = [], impact = []) => ({ move, color, windup, release, impact });
const TABLE = {
  // Swordsman
  swd_riposte_stance: S('guard', 0x9fd8ff, ['aura'], [], ['spark', 'crescent']),
  swd_deflect_guard: S('guard', 0xc8e7ff, ['aura'], [], ['spark', 'ring']),
  swd_lionheart_exec: S('leap', 0xff6a3c, ['aura'], [], ['crescent', 'shockwave', 'spark']),
  swd_sovereign_oath: S('rally', 0xffd25c, ['aura'], [], ['beamSelf', 'motes']),
  swd_excalibur_nova: S('leap', 0xffe9a0, ['aura', 'beamSelf'], [], ['crescent', 'beamDown', 'shockwave']),
  // Archer
  arc_hamstring_shot: S('shot', 0x9dff6a, [], ['spiral'], ['spark']),
  arc_barbed_arrow: S('shot', 0xff9a5c, [], ['spiral'], ['bleed']),
  arc_arrow_storm: S('backflip', 0x5cff9a, ['aura'], ['skyArrow'], ['rain', 'vortex']),
  arc_gale_quiver: S('backflip', 0x7dffd0, ['wind'], ['skyArrow'], ['rain', 'vortex', 'spark']),
  arc_celestial_rain: S('backflip', 0xbfe8ff, ['aura'], ['skyArrow'], ['rain', 'beamDown']),
  arc_heartseeker_arrow: S('shot', 0xff4f8a, ['aura'], ['spiral'], ['spark', 'ring']),
  // Tank
  tnk_iron_provocation: S('slam', 0xffb03a, [], [], ['shockwave']),
  tnk_shield_wall_aura: S('guard', 0x7db2ff, ['aura'], [], ['dome']),
  tnk_earthshatter: S('slam', 0xffc94a, ['aura'], [], ['spikes', 'dome', 'shockwave']),
  tnk_unyielding_fort: S('slam', 0xffd970, ['aura'], [], ['spikes', 'dome', 'ring']),
  tnk_titan_bastion: S('slam', 0x9fd0ff, ['aura', 'beamSelf'], [], ['dome', 'shockwave', 'motes']),
  // Spearman
  spr_pike_wall: S('guard', 0x9fd8ff, [], [], ['spark', 'shockwave']),
  spr_brace_pike: S('guard', 0xffd25c, ['aura', 'charge'], [], ['spark', 'ring']),
  spr_dragon_fang: S('spiral', 0x5cb8ff, ['aura'], [], ['lightning', 'crescent', 'shockwave']),
  spr_valkyrie_descent: S('spiral', 0xffe08a, ['aura', 'wind'], [], ['lightning', 'shatterRing']),
  spr_heaven_splitter: S('spiral', 0xff6a3c, ['aura'], [], ['lightning', 'beamDown', 'crescent']),
  // Crossbowman
  xbow_reload_brace: S('brace', 0xffb347, ['charge'], [], ['ring']),
  xbow_incendiary: S('brace', 0xff7a2a, ['charge'], ['flame'], ['ignite', 'explosion']),
  xbow_siege_arbalest: S('brace', 0xff8a3a, ['charge'], ['muzzle', 'flame'], ['explosion', 'shockwave']),
  xbow_repeating_mech: S('brace', 0xffa64a, ['charge'], ['muzzle'], ['explosion', 'ring']),
  xbow_ballista_barrage: S('brace', 0xff5a2a, ['charge', 'aura'], ['muzzle', 'flame', 'shockRing'], ['explosion', 'shockwave', 'ignite']),
  // Duelist
  due_twin_tap: S('strafe', 0xffe27a, [], ['muzzle'], ['spark']),
  due_smoke_bomb: S('smoke', 0xa0a0b8, [], [], ['smoke', 'ring']),
  due_bullet_ballet: S('spin', 0xffd25c, ['aura'], ['muzzle', 'tracer'], ['spark', 'ring']),
  due_showdown_noon: S('spin', 0xffb347, ['aura'], ['muzzle', 'tracer'], ['shockwave', 'spark']),
  due_high_noon_storm: S('spin', 0xffef9a, ['aura', 'charge'], ['muzzle', 'tracer'], ['spark', 'shockwave']),
  // Assassin
  asn_shadow_step: S('vanish', 0xb36bff, ['smoke'], [], ['crescent', 'smoke']),
  asn_crippling_toxin: S('lunge', 0x9dff6a, [], [], ['poison', 'spark']),
  asn_phantom_guil: S('vanish', 0x9d5cff, ['smoke'], [], ['afterimages', 'crescent']),
  asn_nightfall_mass: S('vanish', 0x6a3cff, ['smoke', 'aura'], [], ['afterimages', 'shockwave']),
  asn_eclipse_phantom: S('vanish', 0x7a4aff, ['smoke'], [], ['afterimages', 'singularity']),
  // Sniper
  snp_chambered_rnd: S('kneel', 0xff5a5a, [], ['muzzle'], ['spark']),
  snp_hollow_point: S('kneel', 0xff9a5a, [], ['muzzle'], ['explosion']),
  snp_one_shot: S('kneel', 0xff2a3a, ['laser'], ['muzzle', 'tracer', 'shockRing'], ['shockwave', 'spark']),
  snp_orbital_spotter: S('kneel', 0xff4a6a, ['laser'], ['muzzle'], ['beamDown', 'shockwave']),
  snp_orbital_railgun: S('kneel', 0x7cf4ff, ['laser', 'charge'], ['tracer', 'shockRing'], ['beamDown', 'explosion']),
  // Mage
  mag_mana_siphon: S('channel', 0x9d7bff, ['runes'], [], ['drain']),
  mag_chain_lightning: S('channel', 0x9fe8ff, ['charge'], [], ['chain', 'spark']),
  mag_cataclysm: S('float', 0xff7a2a, ['runes'], [], ['meteor', 'explosion', 'shockwave']),
  mag_singularity: S('float', 0xb36bff, ['runes'], [], ['singularity', 'ring']),
  mag_apocalypse_nova: S('float', 0xfff0a0, ['runes', 'aura'], [], ['explosion', 'beamDown', 'shockwave']),
  // Healer
  hlr_soothing_mist: S('channel', 0x5cffab, [], [], ['mist', 'motes']),
  hlr_judgement_beam: S('channel', 0xfff2a7, ['aura'], [], ['beamDown', 'spark']),
  hlr_divine_resurrection: S('ascend', 0xffe27a, ['beamSelf'], [], ['beamDown', 'motes']),
  hlr_wrath_of_dawn: S('ascend', 0xffc94a, ['beamSelf'], [], ['beamDown', 'explosion']),
  hlr_miracle_revival: S('ascend', 0xfff6c0, ['beamSelf', 'aura'], [], ['motes', 'ring']),
  hlr_life_link: S('channel', 0xff7ab8, [], [], ['drain', 'spark']),
  // Shared Melee
  mel_sunder_armor: S('lunge', 0xffb03a, [], [], ['shatterRing', 'spark']),
  mel_second_wind: S('rally', 0x7dffb0, [], [], ['motes']),
  mel_blood_for_blood: S('lunge', 0xff3b4e, ['aura'], [], ['crescent', 'bleed']),
  mel_iron_discipline: S('guard', 0xc8d6ff, [], [], ['ring']),
  mel_warlord_cleaver: S('leap', 0xff7a3a, ['aura'], [], ['crescent', 'shockwave', 'spikes']),
  mel_immortal_resolve: S('rally', 0xffd25c, ['aura'], [], ['beamSelf', 'dome']),
  mel_juggernaut_slam: S('leap', 0xffa04a, ['aura'], [], ['shockwave', 'spikes']),
  mel_mercy_killer: S('vanish', 0xd0d0ff, ['smoke'], [], ['crescent']),
  mel_flank_piercer: S('lunge', 0x9fd8ff, [], [], ['spark', 'ring']),
  mel_blood_oath: S('spin', 0xff4a6a, [], [], ['crescent', 'bleed']),
  mel_vanguard_intercept: S('guard', 0x7db2ff, [], [], ['dome']),
  mel_backline_ambush: S('vanish', 0xb36bff, ['smoke'], [], ['crescent', 'spark']),
  mel_blitz_intercept: S('lunge', 0xffe27a, ['aura'], [], ['lightning']),
  // Shared Ranged
  rng_overwatch: S('kneel', 0x9fe8ff, ['laser'], [], ['spark']),
  rng_steady_breath: S('kneel', 0x7cf4ff, [], [], ['ring']),
  rng_tracer_rounds: S('shot', 0xff9a3a, [], ['tracer'], ['spark']),
  rng_pinning_fire: S('shot', 0xffb03a, [], ['muzzle'], ['shockwave']),
  rng_deadeye_proto: S('kneel', 0xff2a3a, ['laser'], ['tracer', 'shockRing'], ['explosion']),
  rng_artillery_beacon: S('backflip', 0xff7a2a, ['aura'], ['skyArrow'], ['meteor', 'explosion']),
  rng_hellfire_salvo: S('brace', 0xff5a2a, ['charge'], ['muzzle', 'flame'], ['explosion', 'ignite']),
  rng_backline_ambush: S('backflip', 0xb36bff, [], ['spiral'], ['spark', 'ring']),
  rng_smoke_screen: S('shot', 0xa0a0b8, [], ['muzzle'], ['smoke']),
  rng_skyfall_hail: S('backflip', 0x9fd8ff, ['aura'], ['skyArrow'], ['rain', 'shatterRing']),
  rng_arcane_mortar: S('brace', 0xb36bff, ['runes'], ['muzzle'], ['explosion', 'ring']),
  rng_homing_seeker: S('shot', 0x7cf4ff, [], ['spiral'], ['ring', 'spark']),
  // Class cards
  cls_fortify_line: S('guard', 0x7db2ff, [], [], ['dome', 'spark']),
  cls_shadow_ambush: S('vanish', 0x9d5cff, ['smoke'], [], ['afterimages']),
  cls_expose_vitals: S('lunge', 0xff9a5c, [], [], ['ring', 'spark']),
  cls_ballistic_foc: S('kneel', 0x9fe8ff, ['laser'], ['muzzle'], ['spark']),
  cls_cursed_hourglass: S('float', 0x9d5cff, ['runes', 'charge'], [], ['singularity', 'motes']),
  // Universal
  uni_tactical_feint: S('strafe', 0xc8d6ff, [], [], ['spark']),
  uni_battle_cry: S('rally', 0xffb03a, [], [], ['shockwave']),
  uni_war_banner: S('rally', 0xffd25c, [], [], ['beamSelf', 'ring']),
  uni_grand_gambit: S('spin', 0xffd25c, ['aura'], [], ['ring', 'beamDown']),
  uni_phoenix_rebirth: S('ascend', 0xff7a2a, ['aura'], [], ['beamSelf', 'motes', 'ring']),
  uni_aegis_ascend: S('ascend', 0x9fd8ff, ['aura'], [], ['dome', 'beamDown']),
  uni_tactical_swap: S('strafe', 0x9fe8ff, [], [], ['ring']),
  uni_reapers_coup: S('vanish', 0x8a6aff, ['smoke', 'aura'], [], ['crescent', 'bleed']),
  uni_vanguard_rally: S('rally', 0x7db2ff, [], [], ['dome', 'motes']),
  uni_aegis_override: S('ascend', 0x7cf4ff, ['aura'], [], ['dome', 'lightning']),
};

export const SIGNATURES = Object.freeze(Object.fromEntries(Object.entries(TABLE).map(([k, v]) => ['card_' + k, Object.freeze(v)])));
export const signatureOf = id => SIGNATURES[id] || null;
// The big ultimates of the spec get a heavier version of their move.
export const isMajestic = id => BY_ID[id]?.rarity === 'Majestic';

const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
const ease = n => 1 - (1 - clamp(n)) ** 3;

// Body offsets for the playing hero at scene time t of clip c: lift and
// hop (metres), spin (radians about the vertical axis), strafe (metres
// toward the camera), tilt (lean), hide (0..1, vanished in smoke), behind
// (1 once the hero is past the target), and pose weights crouch, kneel,
// brace and flip. Pure, so tests can pin each move.
export function bodyAt(sig, c, t) {
  const out = { lift: 0, hop: 0, spin: 0, strafe: 0, tilt: 0, hide: 0, behind: 0, crouch: 0, kneel: 0, brace: 0, flip: -1 };
  if (!sig || !c) return out;
  const span = Math.max(.01, c.impact - c.reveal), k = clamp((t - c.reveal) / span), after = t - c.impact;
  const big = c.rarity === 'Majestic' ? 1 : .6, home = after > 0 ? 1 - smooth(after / .35) : 1;
  if (t < c.reveal) return out;
  switch (sig.move) {
    case 'leap':
      // Rise through the dash, hang, then slam down onto the contact frame.
      out.lift = 1.2 * big * Math.sin(Math.PI * Math.min(1, k * .98) ** 1.4) * (after > 0 ? 0 : 1);
      out.tilt = .35 * smooth((k - .55) / .45);
      out.crouch = k < .18 ? smooth(k / .18) : 0;
      break;
    case 'spiral':
      // Spiral up, then dive diagonally like a lightning bolt.
      out.lift = 1.3 * big * Math.sin(Math.PI * Math.min(1, k) ** .75) * (after > 0 ? 0 : 1);
      out.spin = Math.PI * 4 * ease(Math.min(1, k / .7));
      out.tilt = .55 * smooth((k - .7) / .3);
      break;
    case 'backflip': {
      const f = clamp(k / .6);
      out.flip = k < .6 ? f : -1;
      out.hop = .95 * big * Math.sin(Math.PI * f) * (k < .6 ? 1 : 0);
      break;
    }
    case 'slam':
      out.crouch = k < .6 ? smooth(k / .6) : 0;
      out.lift = k >= .6 && after <= 0 ? .55 * big * Math.sin(Math.PI * (k - .6) / .4) : 0;
      out.brace = home * smooth(k / .3);
      break;
    case 'brace':
      out.kneel = .38 * home * smooth(k / .3);
      out.brace = home * smooth(k / .25);
      out.tilt = after > 0 && after < .25 ? -.18 * Math.sin(Math.PI * after / .25) : 0;
      break;
    case 'spin':
      out.spin = Math.PI * 2 * ease(k);
      out.hop = .18 * big * Math.sin(Math.PI * k);
      break;
    case 'vanish':
      // Smoke-dash: gone through the middle of the move, reappearing past
      // the target (melee) to strike from behind.
      out.hide = k > .3 && k < .86 ? 1 : k > .22 && k <= .3 ? (k - .22) / .08 : k >= .86 && k < .94 ? 1 - (k - .86) / .08 : 0;
      out.behind = c.melee && k >= .5 && (c.last || after <= 0) ? home : 0;
      out.crouch = smooth(k / .25) * .6;
      break;
    case 'kneel':
      out.kneel = .9 * home * smooth(k / .35);
      break;
    case 'float':
      out.lift = .75 * big * smooth(k / .55) * home;
      break;
    case 'ascend':
      out.lift = .45 * big * smooth(k / .5) * home;
      out.brace = .5 * home;
      break;
    case 'guard':
      out.crouch = .45 * home * smooth(k / .3);
      out.brace = home * smooth(k / .25);
      break;
    case 'strafe':
      out.strafe = .55 * Math.sin(Math.PI * k) * (c.shot % 2 ? -1 : 1);
      break;
    case 'smoke':
      out.crouch = .5 * home * smooth(k / .3);
      break;
    case 'channel':
      out.lift = .18 * home * smooth(k / .5);
      break;
    case 'rally':
      out.lift = .22 * home * Math.sin(Math.PI * Math.min(1, k * 1.2));
      out.brace = home;
      break;
    case 'lunge':
      out.tilt = .3 * smooth((k - .5) / .5) * (after > 0 ? home : 1);
      out.crouch = k < .25 ? smooth(k / .25) * .7 : 0;
      break;
    case 'shot':
      out.crouch = .25 * home * smooth(k / .3);
      break;
  }
  return out;
}
