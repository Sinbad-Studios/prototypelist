import { BY_ID, HEROES, CARDS, RARITIES, canEquip } from './cards.js';
import * as meta from './meta.js';
import { icon, portrait, starRow } from './art.js';
import { PREP_FILTERS, compatible, miniCard, refuse, synergy, tag } from './collection.js';

const lanes = ['Front', 'Middle', 'Rear'];
const pad = n => String(n).padStart(2, '0');
export function remainingHpTime(until, now = Date.now()) {
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  return `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
}
export function timer(f) {
  return `<span class="recovery">Recovering: <time data-recover="${f.cooldownUntilTimestamp}">${remainingHpTime(f.cooldownUntilTimestamp)}</time></span>`;
}
// The heartbeat rewrites [data-hp] numbers as heroes regenerate.
export function heroStatus(p, id) {
  const f = p.roster[id];
  if (!f) return 'Not recruited';
  if (f.status !== 'READY') return timer(f);
  if (p.patrols[id]) return 'On expedition';
  return `<span class="hp-tally">${icon('heart',12)} <b data-hp="${id}">${f.currentHp}/${f.maxHp}</b></span>`;
}
// v8.2: an injured hero (0 < HP < max) regenerates 50 HP a minute, or heals
// to full now for gold. The pill counts down; the cost drops as HP returns.
export const healLabel = (cost, gold, unit) => gold < cost ? `<span>Not enough Gold (${unit('coin', cost)})</span>` : `${icon('plus', 14)}<span>Heal (${unit('coin', cost)})</span>`;
export const squadHealLabel = (cost, gold, unit) => gold < cost ? `<span>Not enough Gold · Heal All Squad (${unit('coin', cost)})</span>`
  : `${icon('plus', 15)}<span>Heal All Squad (${unit('coin', cost)})</span><small>15% off</small>`;
export function recovery(p, id, unit, now = Date.now()) {
  const f = p.roster[id];
  if (!meta.injured(f)) return '';
  const cost = meta.healCost(f);
  return `<div class="regen"><span class="regen-pill">${icon('hourglass', 12)} +50 HP/min (Full in <time data-full="${id}">${remainingHpTime(meta.fullAt(p, f, now), now)}</time>)</span>
    <button data-do="heal:${id}" class="heal" data-heal="${id}" data-cost="${cost}" ${p.gold < cost ? 'disabled' : ''}>${healLabel(cost, p.gold, unit)}</button></div>`;
}
export function squadHeal(p, unit) {
  if (!p.squad.some(id => meta.injured(p.roster[id]))) return '';
  const cost = meta.squadHealCost(p);
  return `<button data-do="heal-all" class="heal heal-all" data-heal-all data-cost="${cost}" ${p.gold < cost ? 'disabled' : ''}>${squadHealLabel(cost, p.gold, unit)}</button>`;
}
// v7: the Med-Bay ad runs 15 seconds and can be used once an hour.
export function injuryOptions(id, p, button, unit, now = Date.now()) {
  const ready = meta.medbayReadyAt(p), waiting = now < ready;
  return `<div class="split">${button(`restore:${id}:gems`, `Revive at 50% ${unit('gem',50)}`, '', p.gems < 50)}
    ${button(`restore:${id}:ad`, waiting ? `Next Med-Bay ad <time data-recover="${ready}" data-refresh>${remainingHpTime(ready, now)}</time>`
      : `${icon('play',15)} Med-Bay ad · ${meta.MEDBAY_AD.seconds}s`, '', waiting)}</div>`;
}
// Each lane is a pick button plus, for an injured hero, its recovery row.
export function party(p, button, badge, selected = -1, below = () => '') {
  return `<div class="party">${lanes.map((lane, i) => {
    const id = p.squad[i];
    return `<div class="lane" ${id ? `data-hero="${id}"` : ''}>${button(`lane:${i}`, `<small>${lane}</small>${id ? `${badge(id)}<b>${HEROES[id].name}</b>${heroStatus(p,id)}` : `<i>${icon('plus')}</i><b>Open</b>`}`,
      `lane-pick ${i === selected ? 'chosen' : ''}`, i > p.squad.length)}${id ? below(id) : ''}</div>`;
  }).join('')}</div>`;
}

export function rosterViews(p, {button, badge, panel, unit, wallet, toast, persist, ad, decks, sound = () => {}}, tabs) {
  let lane = 0, scene = '', stage, selectedHero = null, deckHero = null, deckSlot = 0, deckFilter = 'all';
  const sheet = () => document.getElementById('sheet');
  const recovering = id => p.roster[id]?.status === 'DEFEATED_COOLDOWN';
  const readyList = () => Object.keys(p.roster).filter(id => meta.ready(p, id));
  // A level gate only explains itself for an owned, compatible, unequipped card.
  const levelBlock = (hero, id) => hero && p.inventoryCards[id] && canEquip(hero, BY_ID[id]) && !p.roster[hero].cards.includes(id) && meta.levelGate(p, hero, id);
  const refresh = () => {
    if (scene === 'squad') squad(stage, lane, true);
    if (scene === 'heroes') heroes(selectedHero);
    if (scene === 'recruit') recruit();
  };
  // Inline loadout for the hero in the selected lane. Equipping saves at once.
  function editor() {
    const hero = p.squad[lane];
    if (!hero) return `<h3>Edit Loadout</h3><p class="muted">Fill this lane from the ready heroes to edit its four cards.</p>`;
    const cards = p.roster[hero].cards, chosen = BY_ID[cards[deckSlot]];
    const list = compatible(p, hero, deckFilter).sort((a, b) => Number(cards.includes(a.id)) - Number(cards.includes(b.id))
      || RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || a.cost - b.cost);
    // v8.2: cards above the hero's level show REQ: LV X and explain on tap or drop.
    const inventory = list.map(c => {
      const at = cards.indexOf(c.id), gate = at < 0 ? meta.levelGate(p, hero, c.id) : null;
      return miniCard(c, p.stars[c.id], { action: `prep-equip:${c.id}`, disabled: at === deckSlot, hero, attrs: `data-gear="${c.id}"`, lock: gate?.need,
        caption: at === deckSlot ? 'In this slot' : gate ? `Requires Lv ${gate.need}` : at >= 0 ? `Swap with slot ${at + 1}` : `Equip to slot ${deckSlot + 1}` });
    }).join('');
    return `<div class="prep-title"><h3>Edit Loadout: ${HEROES[hero].name} <small class="prep-level">Lv ${p.roster[hero].level}</small></h3>
        <small>Slot ${deckSlot + 1} selected · replacing ${chosen.name} · drag any card onto a slot, or drag slots to reorder</small></div>
      <div class="loadout-bar" aria-label="Equipped cards">${cards.map((id, i) => miniCard(BY_ID[id], p.stars[id],
        { action: `prep-slot:${i}`, chosen: i === deckSlot, hero, attrs: `data-slot="${i}"`, caption: i === deckSlot ? `Slot ${i + 1} · Swap ▸` : `Slot ${i + 1}` })).join('')}</div>
      <div class="prep-tabs" aria-label="Inventory filter">${Object.entries(PREP_FILTERS).map(([key, [title]]) =>
        button(`prep-filter:${key}`, title, key === deckFilter ? 'chosen' : '')).join('')}</div>
      <div class="prep-inventory">${inventory || '<p class="muted">No owned cards in this filter. Win drafts or visit the Skill Card Market.</p>'}</div>
      <div class="synergy" role="status">${synergy(p, cards).text}</div>`;
  }
  function refreshDeck() {
    const host = sheet().querySelector('.prep-deck');
    if (!host) return;
    const grid = host.querySelector('.prep-inventory'), top = grid?.scrollTop || 0;
    host.innerHTML = editor();
    const next = host.querySelector('.prep-inventory');
    if (next) next.scrollTop = top;
  }
  function injured() {
    return Object.keys(p.roster).filter(recovering).map(id => `<div class="med-bay box">
      <div class="row"><span class="injured">${badge(id)}</span><b>${HEROES[id].name}</b>${timer(p.roster[id])}</div>
      ${injuryOptions(id,p,button,unit)}</div>`).join('');
  }
  // Pre-battle stage modal: squad lanes and ready reserves, plus the inline
  // deck editor for whichever lane is selected (gold border).
  function squad(data, slot = Math.min(p.squad.length, 2), keep = false) {
    const scroll = keep ? sheet().querySelector('.content')?.scrollTop || 0 : 0;
    if (p.squad[slot] !== deckHero) deckSlot = 0;
    stage = data; lane = slot; scene = 'squad'; deckHero = p.squad[slot] || null;
    const path = meta.ROUTES[data.path], replay = data.replay;
    // Bench heroes get their own recovery row; squad heroes have it in their lane.
    const candidates = readyList().map(id => `<div class="reserve-card" data-hero="${id}">${button(`field:${id}`, `${badge(id)}<b>${HEROES[id].name}</b>${heroStatus(p,id)}`,
      'reserve', p.squad[lane] === id || (!p.squad[lane] && p.squad.includes(id)))}${p.squad.includes(id) ? '' : recovery(p, id, unit)}</div>`).join('');
    // A cleared node reopens this modal as a replay: half gold × stars, no draft.
    const replayStrip = replay ? `<div class="replay-strip">${starRow(replay.best, 17)}<span><b>Best ${replay.best} / 3</b> · Replay pays half gold × stars:
      ${replay.gold.map((g, i) => `${i + 1}★ ${unit('coin', g)}`).join(' · ')} · No card draft${replay.bonus ? ` · <b>Beat ${replay.best}★: +${unit('coin', replay.bonus)} bonus</b>` : ''}</span></div>` : '';
    panel(data.title, `<div class="prep">
      <section class="stack squad-view prep-squad">
        <div class="enemy-preview">${data.enemies.map(f => badge(f.hero,true)).join('')}<span>${data.enemies.map(f => f.name).join(' · ')}</span></div>
        ${replayStrip}
        ${path ? `<div class="perk"><b>${path.title}</b> · ${path.risk}<br>${path.bonus}</div>` : ''}
        ${data.hazard ? `<p class="hazard">${data.hazard}</p>` : ''}
        <h3>Choose your squad</h3>${party(p,button,badge,lane, id => recovery(p, id, unit))}${squadHeal(p, unit)}
        <p class="muted">${meta.canFight(p) ? 'Tap a lane to edit its loadout, or tap a ready hero to swap it in.' : 'Choose three ready heroes. Recruit a reserve or use the Med-Bay to fill an open slot.'}</p>
        <div class="reserve-grid">${candidates}</div>${injured()}
        ${button('recruit', `${icon('market')} Recruit heroes`)}
      </section>
      <section class="prep-deck" aria-label="Loadout editor">${editor()}</section>
      <div class="prep-foot">${button('fight-stage', `${icon(replay ? 'refresh' : 'fight')} ${replay ? 'Replay' : 'Fight'} Stage <span>${data.chapter}-${data.stage}</span>`, 'primary', !meta.canFight(p))}</div>
    </div>`, 'close', `${replay ? '<span class="replay-badge">REPLAY STAGE</span>' : ''}${data.difficulty} · Stage ${data.chapter}-${data.stage}${data.boss ? ' · Boss' : data.elite ? ' · Elite' : ''}`, true);
    if (replay) sheet().classList.add('replay');
    sheet().dataset.roster = 'squad';
    sheet().classList.add('prep-modal');
    if (keep) sheet().querySelector('.content').scrollTop = scroll;
  }
  function heroes(hero = selectedHero || p.squad[0] || Object.keys(p.roster)[0]) {
    scene = 'heroes'; selectedHero = hero;
    const f = p.roster[hero], h = HEROES[hero], active = p.squad.indexOf(hero);
    const stats = meta.heroStats(hero, f.level), maxed = f.level >= meta.MAX_LEVEL;
    const list = Object.keys(p.roster).map(id => button(`fighter:${id}`,
      `${badge(id)}<span><b>${HEROES[id].name}</b>${heroStatus(p,id)}</span>`,
      `hero-choice ${id === hero ? 'chosen' : ''} ${recovering(id) ? 'injured' : ''}`)).join('');
    panel('Heroes', `<div class="stack">${wallet()}
      <div class="split">${button('recruit', 'Recruit heroes')}${button('patrol', 'Expeditions')}</div>
      <div class="hero-choices">${list}</div>
      <div class="bio" data-hero="${hero}"><div class="likeness ${recovering(hero) ? 'injured' : ''}">${portrait(hero)}</div><div><h3>${h.name} · Lv ${f.level}</h3>
        <p>${h.role}${h.specialty ? ' / ' + h.specialty : ''} · ${h.range}</p><p>${heroStatus(p,hero)}</p>
        <p>${stats.speed} Speed · ${stats.skill} Skill · ${stats.morale} Morale</p></div></div>
      ${recovery(p, hero, unit)}
      ${recovering(hero) ? injuryOptions(hero,p,button,unit) : p.patrols[hero] ? button('patrol', 'View expedition') : `
        <div class="row xp-line">${maxed ? '<span>Max level</span>' : `<span>${f.xp} / ${meta.xpToNext(f.level)} XP</span><span class="xp-bar"><i style="width:${Math.round(100 * f.xp / meta.xpToNext(f.level))}%"></i></span>`}
          ${button('train', maxed ? 'Lv 30' : `+1 level ${unit('coin',meta.trainingCost(f))}`, '', maxed || p.gold < meta.trainingCost(f))}</div>
        <h3>Assign to a lane</h3><div class="split">${lanes.map((name,i) => button(`deploy:${i}`, `<small>${name}</small>${HEROES[p.squad[i]]?.name || 'Open'}`,
          `column ${i === active ? 'chosen' : ''}`, i === active || i > p.squad.length || (!p.squad[i] && active >= 0))).join('')}</div>`}
      ${button('loadout',`${icon('deck')} Edit ${h.name} deck`)}</div>`, 'close', `${Object.keys(p.roster).length} / 10 recruited`, true);
    document.getElementById('sheet').dataset.roster = 'heroes';
  }
  function recruit() {
    scene = 'recruit';
    const offers = Object.values(HEROES).sort((a,b) => Number(!!p.roster[a.id]) - Number(!!p.roster[b.id]) || a.gold - b.gold).map(h => {
      const f = p.roster[h.id], signature = CARDS.filter(c=>c.pool===h.id);
      return `<section class="box recruit-tile ${recovering(h.id) ? 'resting' : ''}">
        <div class="bio">${portrait(h.id)}<div><h3>${h.name}</h3><p>${h.role}${h.specialty ? ' / ' + h.specialty : ''} · ${h.range}</p>
          <p>${h.hp} HP · ${h.speed} Speed</p><p>${h.skill} Skill · ${h.morale} Morale</p></div></div>
        <details><summary>Signature cards · ${signature.length}</summary>${signature.map(c => `<p><b>${c.name}</b> ${tag(c)}<br>${c.cost} energy · ${c.attack} ATK / ${c.shield} SHD<br>${c.text}</p>`).join('')}</details>
        ${f ? button(`fighter:${h.id}`, recovering(h.id) ? timer(f) : 'Owned · Manage') : `<div class="split">${['gold','gems'].map(k => {
          const cost=meta.unlockCost(h.id,k);
          return button(`hire:${h.id}:${k}`, `Recruit ${unit(k==='gold'?'coin':'gem',cost)}`, '', p[k]<cost);
        }).join('')}</div>`}</section>`;
    }).join('');
    panel('Marketplace', `<div class="stack">${wallet()}${tabs('recruit')}<div class="recruit-grid">${offers}</div></div>`, 'close', 'Recruit heroes', true);
    document.getElementById('sheet').dataset.roster = 'recruit';
  }
  function act(key, value, more) {
    switch (key) {
      case 'fighter': heroes(value); break;
      case 'barracks': heroes(); break;
      case 'recruit': recruit(); break;
      case 'lane': {
        squad(stage, +value, true);
        // Stacked phone layout: bring the freshly loaded loadout into view.
        const deck = sheet().querySelector('.prep-deck'), box = sheet().querySelector('.content');
        if (deck?.getBoundingClientRect && deck.getBoundingClientRect().top > box.getBoundingClientRect().bottom - 140) {
          deck.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
        break;
      }
      case 'prep-slot': deckSlot = +value; refreshDeck(); break;
      case 'prep-drop': {
        const gate = levelBlock(p.squad[lane], value);
        if (gate) { refuse(sheet(), value, gate, toast); return true; }
        deckSlot = more; return act('prep-equip', value);
      }
      case 'prep-filter': if (Object.hasOwn(PREP_FILTERS, value)) { deckFilter = value; refreshDeck(); } break;
      case 'prep-equip': {
        const hero = p.squad[lane], gate = levelBlock(hero, value);
        if (gate) { refuse(sheet(), value, gate, toast); break; }
        if (hero && meta.swapOrEquip(p, hero, deckSlot, value)) {
          persist();
          refreshDeck();
          toast(`${BY_ID[value].name} equipped`);
        }
        break;
      }
      case 'train': if (meta.train(p, selectedHero)) { persist(); heroes(selectedHero); } break;
      case 'field': case 'deploy': {
        const hero = key === 'field' ? value : selectedHero;
        if (meta.deploy(p, hero, key === 'field' ? lane : +value)) {
          persist();
          if (key === 'field' && p.squad.length < 3) lane = p.squad.length;
          refresh();
        }
        break;
      }
      case 'hire':
        if (meta.unlock(p,value,more)) { persist(); heroes(value); toast(`${HEROES[value].name} recruited`); }
        else toast('Insufficient funds');
        break;
      case 'restore': {
        const grant = () => {
          if (meta.revive(p, value, more)) persist();
          refresh();
        };
        if (more === 'ad') ad('Med-Bay · Full recovery', grant, meta.MEDBAY_AD.seconds, refresh); else grant();
        break;
      }
      case 'loadout': decks(selectedHero); break;
      // v8.2 instant Gold healing: one hero, or the whole squad at 15% off.
      case 'heal': case 'heal-all': {
        const ids = key === 'heal' ? [value] : p.squad.filter(id => meta.injured(p.roster[id]));
        if (!(key === 'heal' ? meta.healHero(p, value) : meta.healSquad(p))) { toast('Not enough Gold'); break; }
        persist();
        refresh();
        sound('heal');
        for (const id of ids) for (const el of sheet().querySelectorAll(`[data-hero="${id}"]`)) el.classList.add('healed');
        toast(key === 'heal' ? `${HEROES[value].name} is back to full HP` : 'Squad back to full HP');
        break;
      }
      default: return false;
    }
    return true;
  }
  // Drag-and-drop from the inventory onto one of the lane hero's 4 slots, or
  // between slots; while hovering, the summary bar shows the would-be deck.
  const dropCard = (id, slot) => { if (scene === 'squad' && Number.isInteger(slot)) act('prep-drop', id, slot); };
  const previewDeck = ids => {
    const bar = sheet().querySelector('.prep-deck .synergy'), hero = p.squad[lane];
    if (!bar || !hero) return;
    bar.textContent = synergy(p, ids || p.roster[hero].cards).text;
    bar.classList.toggle('previewing', Boolean(ids));
  };
  return { act, squad, refresh, dropCard, previewDeck };
}
