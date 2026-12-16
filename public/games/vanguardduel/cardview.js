// v7 BattleCardVisual: the one card face used by the battle hand, the deck
// manager, the stage-modal editor, the victory draft and the market. Rarity
// frame, cost orb, equip tag, centred art, ATK/SHD badges, target badge and
// the action text. Every size is the same markup; cards.css scales it with
// container units and trims detail on very small slots.
import { HEROES, canEquip, poolName, targetLabels } from './cards.js';
import { icon, portrait } from './art.js';
import { explain } from './actions.js';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
// Art: the playing hero in battle, the exclusive hero, or a hero who can
// equip a shared card (a squad member first).
export function artHero(c, squad = []) {
  return HEROES[c.pool] ? c.pool : squad.find(h => canEquip(h, c)) || Object.keys(HEROES).find(h => canEquip(h, c));
}
export function targetBadge(c) {
  const [symbol, text] = targetLabels[c.targetRule];
  return `<span class="target-tag" data-rule="${c.targetRule}">${icon(symbol, 13)}${text}</span>`;
}

// o: action, atk, shd, cost, who (playing hero name), hero (art), tagline
// (replaces the equip tag), chip (top-right art badge), caption, cls,
// pressed, disabled, attrs (extra raw attributes), label (aria-label),
// lock (v8.2: hero level the selected hero still needs, shown as REQ: LV X).
export function cardVisual(c, o = {}) {
  const atk = o.atk ?? c.attack, shd = o.shd ?? c.shield, cost = o.cost ?? c.cost;
  const hero = o.hero || artHero(c, o.squad);
  const label = o.label || `${c.name}, ${cost} energy, ${c.rarity}, ${poolName(c.pool)}, ${targetLabels[c.targetRule][1]}${o.lock ? `, requires level ${o.lock}` : ''}`;
  const attrs = [o.action ? `data-do="${o.action}"` : '', `data-card="${c.id}"`, o.pressed != null ? `aria-pressed="${o.pressed}"` : '',
    o.lock ? `data-lock="${o.lock}"` : '', o.disabled ? 'disabled' : '', o.attrs || ''].filter(Boolean).join(' ');
  return `<button type="button" class="bcard ${c.rarity} ${hero} ${o.lock ? 'locked' : ''} ${o.cls || ''}" aria-label="${esc(label)}" ${attrs}>
    <span class="bc-art">${portrait(hero)}<span class="cost">${cost}</span><span class="bc-rarity">${c.rarity}</span>${o.chip || ''}
      ${o.lock ? `<span class="bc-lock">${icon('lock', 11)}REQ: LV ${o.lock}</span>` : ''}</span>
    <span class="bc-tag">${o.tagline || poolName(c.pool)}</span>
    <b class="bc-name">${c.name}</b>
    <span class="bc-stats"><span class="bc-atk">${icon('atk', 14)}${atk}</span>${targetBadge(c)}<span class="bc-shd">${icon('shield', 14)}${shd}</span></span>
    <span class="bc-text">${explain(c, { atk, shd, who: o.who })}</span>
    ${o.caption ? `<small class="bc-cap">${o.caption}</small>` : ''}</button>`;
}

// v8.2 victory loot: a gold pouch in an ornate gold frame, same button shape
// and options (action, cls, pressed, disabled, caption) as a card.
export function goldVisual(gold, o = {}) {
  const attrs = [o.action ? `data-do="${o.action}"` : '', o.pressed != null ? `aria-pressed="${o.pressed}"` : '', o.disabled ? 'disabled' : '']
    .filter(Boolean).join(' ');
  return `<button type="button" class="bcard gold-pouch ${o.cls || ''}" aria-label="Gold pouch, ${gold} gold" ${attrs}>
    <span class="bc-art pouch-art">${icon('coin', 64)}<span class="bc-rarity">Treasure</span></span>
    <span class="bc-tag">Gold pouch</span><b class="bc-name">+${gold.toLocaleString('en-US')} Gold</b>
    <span class="bc-text">A sack of coins from the battlefield, paid straight to your purse when you claim it.</span>
    ${o.caption ? `<small class="bc-cap">${o.caption}</small>` : ''}</button>`;
}

// The face-down back, shared by the draw pile and the deal animation.
export const cardBack = (cls = '') => `<span class="card-back ${cls}" aria-hidden="true"><span>${icon('crest', 30)}</span></span>`;
