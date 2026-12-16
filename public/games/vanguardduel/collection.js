import { BY_ID, CARDS, HEROES, RARITIES, canEquip, poolName, targetLabels } from './cards.js';
import { starMult } from './engine.js';
import { icon, portrait } from './art.js';
import { levelGate, swapOrEquip } from './meta.js';
import { cardVisual } from './cardview.js';

export function tag(c) {
  const [symbol, text] = targetLabels[c.targetRule];
  return `<span class="target-tag" data-rule="${c.targetRule}">${icon(symbol, 13)}${text}</span>`;
}
function numbers(c, multiplier = 1) {
  const n = v => Math.round(v * multiplier);
  return `<span class="card-stats"><span class="atk">${icon('atk', 15)}${n(c.attack)}</span><span class="shield">${icon('shield', 15)}${n(c.shield)}</span></span>`;
}

// v7: the draft, both editors and the market all use the shared card face.
export function prize(p, id, index, selected, full) {
  return cardVisual(BY_ID[id], { action: `claim:${index}`, cls: `prize ${selected ? 'taken' : ''}`, pressed: selected,
    disabled: full && !selected, squad: p.squad, caption: selected ? `Claimed ${icon('check', 15)}` : `Pick ${index + 1}` });
}

// Pre-battle stage modal: inventory filters for the selected hero.
export const PREP_FILTERS = {
  all: ['All Compatible', () => true],
  signature: ['Signature', (c, hero) => c.pool === hero],
  kit: ['Class/Range', (c, hero) => c.pool !== hero && c.pool !== 'Universal'],
  universal: ['Universal', c => c.pool === 'Universal'],
};
export function compatible(p, hero, filter = 'all') {
  const test = PREP_FILTERS[filter]?.[1] ?? PREP_FILTERS.all[1];
  return CARDS.filter(c => p.inventoryCards[c.id] && canEquip(hero, c) && test(c, hero));
}
// Totals use the same star-scaled numbers the mini-cards show.
export function synergy(p, ids) {
  const cards = ids.map(id => BY_ID[id]);
  const total = key => Math.round(cards.reduce((sum, c) => sum + c[key] * starMult(p.stars[c.id]), 0));
  const avg = cards.reduce((sum, c) => sum + c.cost, 0) / cards.length, atk = total('attack'), shd = total('shield');
  return { avg, atk, shd, text: `Avg Energy: ${avg.toFixed(2)} | Total Deck ATK: ${atk} | Total Deck SHD: ${shd}` };
}
export function miniCard(c, stars, { action, chosen = false, caption = '', disabled = false, attrs = '', hero, lock } = {}) {
  const k = starMult(stars);
  // In a hero's own editor the action text names that hero, not "Fighter".
  return cardVisual(c, { action, cls: chosen ? 'chosen' : '', pressed: chosen, disabled, caption, attrs, hero, who: HEROES[hero]?.name, lock,
    atk: Math.round(c.attack * k), shd: Math.round(c.shield * k) });
}
// v8.2 level gate feedback: shake the card and say what the hero needs.
export const gateMessage = gate => `Requires ${gate.hero} Level ${gate.need} (Current: Lv ${gate.have})`;
export function refuse(root, id, gate, toast) {
  for (const el of root.querySelectorAll(`[data-card="${id}"]`)) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  }
  toast(gateMessage(gate));
}

const slots = ['Primary', 'Secondary', 'Tactical', 'Utility'];
const categories = {
  All: () => true,
  Exclusive: c => Boolean(HEROES[c.pool]),
  Melee: c => c.pool === 'Melee', Ranged: c => c.pool === 'Ranged',
  Universal: c => c.pool === 'Universal',
  Class: c => ['Vanguard', 'Skirmisher', 'Marksman & Arcane', 'Arcane'].includes(c.pool),
};

export function loadout(p, { button, panel, badge, persist, toast }) {
  const sheet = document.getElementById('sheet');
  let hero, slot = 0, category = 'All', rarity = 'All', usable = false, drag;

  function inventoryCard(c) {
    const cards = p.roster[hero].cards, at = cards.indexOf(c.id);
    const allowed = canEquip(hero, c), current = at === slot, stars = p.stars[c.id] || 1;
    // Locked cards stay tappable so the attempt can explain the level gate.
    const gate = allowed && at < 0 ? levelGate(p, hero, c.id) : null;
    const command = !allowed ? 'Incompatible' : current ? 'Equipped' : gate ? `Lv ${gate.need}` : at >= 0 ? 'Swap' : 'Equip';
    return miniCard(c, stars, { action: `equip:${c.id}`, disabled: !allowed || current, hero: allowed ? hero : undefined, lock: gate?.need,
      caption: `★${stars} · ×${p.inventoryCards[c.id]} · ${command}`, attrs: `data-gear="${c.id}"` });
  }
  function refresh(reset = true) {
    const equipped = p.roster[hero].cards;
    const fits = c => canEquip(hero, c);
    const list = CARDS.filter(c => p.inventoryCards[c.id] && categories[category](c) &&
      (rarity === 'All' || c.rarity === rarity) && (!usable || fits(c)));
    const priority = c => !fits(c) ? 2 : equipped.includes(c.id) ? 1 : 0;
    list.sort((a, b) => priority(a) - priority(b) || RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity));
    sheet.querySelector('.gear-slots').innerHTML = equipped.map((id, i) =>
      miniCard(BY_ID[id], p.stars[id], { action: `slot:${i}`, chosen: slot === i, hero, caption: `${i + 1} · ${slots[i]}`, attrs: `data-slot="${i}"` })).join('');
    sheet.querySelector('.slot-title').textContent = HEROES[hero].name;
    sheet.querySelector('.inventory-count').textContent = `${list.length} shown · ${Object.keys(p.inventoryCards).length} owned`;
    const grid = sheet.querySelector('.inventory');
    const top = reset ? 0 : grid.scrollTop;
    grid.innerHTML = list.map(inventoryCard).join('') || '<p class="muted">No owned cards match. Try a different filter.</p>';
    grid.scrollTop = top;
    sheet.querySelectorAll('[data-hero]').forEach(b => b.classList.toggle('chosen', b.dataset.hero === hero));
  }

  function show(h = hero || p.squad[0] || Object.keys(p.roster)[0], position = 0) {
    hero = h; slot = position; category = rarity = 'All'; usable = false;
    const options = values => values.map(v => `<option value="${v}">${v}</option>`).join('');
    panel('Equip cards', `<div class="equipment">
      <div class="tabs roster-tabs">${Object.keys(p.roster).map(id => `<button data-do="deck:${id}" data-hero="${id}">${badge(id)}${HEROES[id].name}</button>`).join('')}</div>
      <div class="kit-filters">
        <select aria-label="Equip pool" id="pool-filter">${options(Object.keys(categories))}</select>
        <select aria-label="Rarity" id="rarity-filter"><option value="All">All rarities</option>${options(RARITIES)}</select>
        ${button('compatible', 'Fits only', 'fit-only')}</div>
      <div class="kit-columns">
        <section><h3 class="slot-title"></h3><div class="gear-slots"></div></section>
        <section><h3 class="inventory-count"></h3><div class="inventory"></div></section>
      </div>
      <div class="kit-foot"><p>Pick a slot and tap Equip, or drag a card onto a slot.</p>${button('close', 'Done', 'primary')}</div>
    </div>`, 'close', 'Character loadout · 4 distinct cards', true);
    sheet.classList.add('arsenal');
    sheet.querySelector('#pool-filter').onchange = e => { category = e.target.value; refresh(); };
    sheet.querySelector('#rarity-filter').onchange = e => { rarity = e.target.value; refresh(); };
    refresh();
    sheet.querySelector('[data-hero].chosen')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function put(id, i) {
    const gate = !p.roster[hero].cards.includes(id) && levelGate(p, hero, id);
    if (gate) return refuse(sheet, id, gate, toast);
    if (!swapOrEquip(p, hero, i, id)) return;
    slot = i; persist(); refresh(false); toast(`${BY_ID[id].name} equipped`);
  }
  function act(key, value) {
    if (key === 'decks') return show();
    if (key === 'deck') { hero = value; slot = 0; refresh(); }
    if (key === 'slot') { slot = +value; refresh(false); }
    if (key === 'equip') put(value, slot);
    if (key === 'compatible') {
      usable = !usable;
      sheet.querySelector('.fit-only').classList.toggle('chosen', usable);
      refresh();
    }
  }
  function cancel() {
    if (!drag) return;
    clearTimeout(drag.hold);
    cancelAnimationFrame(drag.raf);
    drag.ghost?.remove();
    drag.item.classList.remove('lifted');
    mark(null);
    sheet.classList.remove('drag-armed');
    drag = null;
  }
  // The four equipped ids in slot order, read from the slots on screen.
  const deckOnScreen = () => [...sheet.querySelectorAll('[data-slot]')].sort((a, b) => a.dataset.slot - b.dataset.slot).map(s => s.dataset.card);
  // Highlight the slot under the pointer with what a drop there would do,
  // and preview the resulting deck in the summary bar.
  function mark(over) {
    const d = drag;
    if (!d || over === d.over) return;
    if (d.over) { d.over.classList.remove('drop-here', 'drop-refused'); delete d.over.dataset.drop; }
    d.over = over;
    if (!over) return d.preview?.(null);
    const target = +over.dataset.slot, deck = deckOnScreen(), at = deck.indexOf(d.card);
    const refused = at < 0 && d.item.dataset.lock;
    over.classList.add(refused ? 'drop-refused' : 'drop-here');
    over.dataset.drop = refused ? `Requires Lv ${d.item.dataset.lock}` : at >= 0 ? `Drop to swap with slot ${target + 1}` : `Drop to equip in slot ${target + 1}`;
    if (refused) return d.preview?.(null);
    if (at >= 0) [deck[at], deck[target]] = [deck[target], deck[at]];
    else deck[target] = d.card;
    d.preview?.(deck);
  }
  // A copy of the card, sized like a slot, follows the pointer; every slot
  // pulses until the drop.
  function lift(x, y) {
    const d = drag;
    clearTimeout(d.hold);
    const rect = d.item.getBoundingClientRect(), slotBox = sheet.querySelector('[data-slot]')?.getBoundingClientRect();
    const ghost = d.ghost = d.item.cloneNode(true);
    for (const a of ['data-do', 'data-gear', 'data-slot', 'disabled']) ghost.removeAttribute(a);
    ghost.inert = true;
    ghost.classList.remove('chosen', 'drop-here', 'shake');
    ghost.classList.add('loadout-ghost');
    Object.assign(d, { w: rect.width, h: rect.height, s: Math.min(1, .8 * (slotBox?.width || rect.width) / rect.width) });
    Object.assign(ghost.style, { width: rect.width + 'px', height: rect.height + 'px' });
    ghost.style.setProperty('--ghost-scale', d.s.toFixed(3));
    sheet.append(ghost);
    d.item.classList.add('lifted');
    sheet.classList.add('drag-armed');
    navigator.vibrate?.(12);
    follow(x, y);
    d.raf = requestAnimationFrame(edgeScroll);
  }
  // Holding a card near the top or bottom of the sheet scrolls it, so the
  // slots can be reached on short screens (phones held sideways).
  function edgeScroll() {
    const d = drag, box = sheet.querySelector('.content');
    if (!d?.ghost || !box) return;
    // Over a slot the list holds still, so the target can't slide away.
    const r = box.getBoundingClientRect(), edge = Math.min(44, r.height / 6);
    const push = d.over ? 0 : d.cy < r.top + edge ? d.cy - r.top - edge : d.cy > r.bottom - edge ? d.cy - r.bottom + edge : 0;
    if (push) {
      const before = box.scrollTop;
      box.scrollTop += Math.sign(push) * Math.min(16, 2 + Math.abs(push) / 3);
      if (box.scrollTop !== before) follow(d.cx, d.cy);
    }
    d.raf = requestAnimationFrame(edgeScroll);
  }
  // The copy floats just above the pointer (and a finger), so the slot under
  // it and its drop label stay visible.
  function follow(x, y) {
    const d = drag, host = sheet.getBoundingClientRect();
    d.ghost.style.translate = `${x - host.left - d.w / 2}px ${y - host.top - d.h / 2 - d.h * d.s / 2 - 14}px`;
    const over = document.elementFromPoint(x, y)?.closest('[data-slot]');
    mark(over && over !== d.item ? over : null);
  }
  // v8.2 drag-and-drop for both loadout editors. A collection card drops on
  // any of the four slots, and a slot drops on another slot to swap them.
  // A mouse or pen starts after a 6 px move. On touch a sideways move or a
  // 300 ms hold starts the drag, so vertical swipes still scroll the list.
  // place(id, slot) equips (default: this editor); preview(ids) shows the
  // would-be deck in the summary bar, or the real one again for null.
  function onPointer(e, place = put, preview = null) {
    if (e.type === 'pointerdown') {
      const item = e.target.closest('[data-gear], [data-slot]');
      if (!item || item.disabled || e.button > 0 || !item.closest('#sheet')) return false;
      cancel();
      drag = { item, id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, preview,
        touch: e.pointerType === 'touch', card: item.dataset.gear || item.dataset.card };
      if (drag.touch) drag.hold = setTimeout(() => { if (drag && !drag.ghost) lift(drag.cx, drag.cy); }, 300);
      else item.setPointerCapture?.(e.pointerId);
      return false;
    }
    if (!drag || drag.id !== e.pointerId) return false;
    if (e.type === 'pointermove') {
      drag.cx = e.clientX; drag.cy = e.clientY;
      if (!drag.ghost) {
        const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
        if (Math.hypot(dx, dy) < (drag.touch ? 8 : 6)) return false;
        if (drag.touch && dy > dx) { cancel(); return false; }
        lift(e.clientX, e.clientY);
      }
      follow(e.clientX, e.clientY);
      return true;
    }
    if (e.type === 'pointerup' || e.type === 'pointercancel') {
      const d = drag, lifted = Boolean(d.ghost), over = d.over;
      cancel();
      if (!lifted) return false;
      if (e.type === 'pointerup' && over) place(d.card, +over.dataset.slot);
      return true;
    }
    return false;
  }
  // While a card is lifted on touch, the finger moves the card, not the page.
  sheet.addEventListener('touchmove', e => { if (drag?.ghost) e.preventDefault(); }, { passive: false });
  sheet.addEventListener('contextmenu', e => { if (drag) e.preventDefault(); });
  return { act, show, onPointer };
}
