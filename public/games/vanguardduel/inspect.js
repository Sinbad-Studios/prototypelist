// v9 hold-to-inspect. Pressing a card in the battle hand for 220 ms without
// moving more than 10 px opens a large, high-contrast card inspector above
// the hand, clear of the thumb. Releasing closes it without playing the
// card; sliding up more than 18 px while it is open turns the hold into the
// usual drag onto the hero.
import { ALLY_RULES, poolName, targetLabels } from './cards.js';
import { MATCHUP, matchup } from './engine.js';
import { explain } from './actions.js';
import { icon } from './art.js';

export const HOLD = Object.freeze({ delay: 220, slop: 10, lift: 18 });

// One pointer sample of a press: `held` ms since the press and the offset
// (dx, dy) from the press point. 'wait' until the hold time, 'move' once it
// travels past the slop before that (a drag or a scroll), 'inspect' while
// held, and 'drag' when an open inspector is slid upward.
export function holdStep({ inspecting = false, held = 0, dx = 0, dy = 0 }) {
  if (inspecting) return -dy > HOLD.lift ? 'drag' : 'inspect';
  if (Math.hypot(dx, dy) > HOLD.slop) return 'move';
  return held >= HOLD.delay ? 'inspect' : 'wait';
}

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

// The first enemy a hand card would hit, for the class matchup line.
export function firstFoe(entry, enemies = []) {
  const { card, user } = entry;
  return ALLY_RULES.has(card.targetRule) ? enemies[0] : (entry.targets || []).find(t => t && t.side !== user.side);
}

// entry: a planning-view hand card ({ key, card, user, owner, attack,
// shield, cost, targets }). queued: hand entries already in the plan.
export function inspectorHtml(entry, { queued = [], enemies = [] } = {}) {
  const { card: c, user } = entry, hits = c.hits || 1;
  const [symbol, rule] = targetLabels[c.targetRule];
  const foe = entry.attack > 0 ? firstFoe(entry, enemies) : null;
  const m = foe ? matchup(user.role, foe.role) : 'neutral';
  const pct = Math.round(Math.abs(MATCHUP[m].net - 1) * 100);
  const versus = !entry.attack ? 'No attack on this card'
    : !foe ? 'No enemy in range'
    : m === 'neutral' ? `${user.role} vs ${foe.role} (${foe.name}): neutral ×1`
    : `${user.role} vs ${foe.role} (${foe.name}): ${m === 'strong' ? `STRONG ×1.38 (+${pct}%)` : `WEAK ×0.68 (−${pct}%)`}`;
  const partners = queued.filter(q => q.owner === entry.owner && q.key !== entry.key).length;
  const combo = partners ? `On: ${partners + 1} cards on the ${user.name} add Skill damage`
    : `Queue another ${user.name} card for a Skill combo`;
  return `<div class="insp-card ${c.rarity}" data-card="${c.id}">
    <header><span class="cost" aria-label="${entry.cost} energy">${entry.cost}</span>
      <div class="insp-title"><b>${esc(c.name)}</b><span class="insp-rarity">${c.rarity}</span></div>
      <span class="insp-equip">${esc(poolName(c.pool))}</span></header>
    <p class="insp-action">${explain(c, { atk: entry.attack, shd: entry.shield, who: user.name })}</p>
    <dl class="insp-stats">
      <div><dt>Target</dt><dd>${icon(symbol, 15)}${rule}</dd></div>
      <div><dt>⚔️ Attack</dt><dd>${entry.attack}${hits > 1 ? ` × ${hits} hits` : ''}</dd></div>
      <div><dt>🛡️ Shield</dt><dd>${entry.shield}</dd></div>
      <div class="insp-${m}"><dt>Class</dt><dd>${esc(versus)}</dd></div>
      <div><dt>Combo</dt><dd>${esc(combo)}</dd></div>
    </dl>
    <small class="insp-hint">Release to close · slide up to drag</small>
  </div>`;
}

// Fixed position for the inspector, clear of the thumb on the hand: centred
// above the tray, or beside it (over the arena) when a short landscape
// screen has no room above, always inside the viewport.
export function inspectorBox(tray, size, viewport) {
  const width = Math.min(size.width, viewport.width - 16), height = size.height;
  const centred = Math.max(8, Math.min(viewport.width - width - 8, tray.left + tray.width / 2 - width / 2));
  if (tray.top - height - 10 >= 8) return { left: centred, top: tray.top - height - 10, width, place: 'above' };
  const top = Math.max(8, Math.min(viewport.height - height - 8, tray.top + tray.height / 2 - height / 2));
  if (tray.left - width - 10 >= 8) return { left: tray.left - width - 10, top, width, place: 'beside' };
  return { left: centred, top: 8, width, place: 'top' };
}
