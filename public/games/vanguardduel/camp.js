// Menus outside battle. Only the local profile and the sheet controls cross
// this boundary; shop actions have no access to the playtest bridge.
import { icon, portrait } from './art.js';
import { BY_ID, HEROES, RARITIES, poolName } from './cards.js';
import * as meta from './meta.js';

const $ = id => document.getElementById(id);
const lanes = ['Front', 'Mid', 'Back'];
const marketTabs = { market: 'Market', packs: 'Packs', store: 'Store', season: 'Pass' };
const timer = until => `<time data-until="${until}">${remaining(until)}</time>`;
function remaining(until) {
  const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
}

export function camp(p, { button, unit, wallet, cardLine, panel, toast, persist, badge, ad, decks }) {
  let screen, currentHero, ingredients = [], tier = 0;
  const price = (currency, amount) => unit(currency === 'gold' ? 'coin' : 'gem', amount);
  const tile = (id, count = 1) => {
    const c = BY_ID[id];
    return `<div class="drop ${c.rarity}">${icon('deck')}<b>${c.name}${count > 1 ? ` ×${count}` : ''}</b><small>${c.rarity}</small></div>`;
  };
  const contents = item => [item.hero && HEROES[item.hero].name, item.skin && meta.STYLES[item.skin].name,
    item.gold && unit('coin', item.gold), item.gems && unit('gem', item.gems), item.card && BY_ID[item.card].name].filter(Boolean).join(' · ');

  function update(ok, show, message = '') {
    if (!ok) { toast('Unavailable'); return; }
    persist();
    show();
    if (message) toast(message);
  }
  function showScreen(key, title, body, label, wide = false) {
    screen = key;
    panel(title, `<div class="stack">${wallet()}${body}</div>`, 'close', label, wide);
    $('sheet').dataset.camp = key;
  }
  function barracks(hero = currentHero || p.squad[0]) {
    currentHero = hero;
    const h = HEROES[hero], f = p.roster[hero], slot = p.squad.indexOf(hero);
    const lv = f?.level || 1;
    const recruits = Object.values(HEROES).map(r => button(`fighter:${r.id}`,
      `${badge(r.id)}<span>${r.name}<small>${p.patrols[r.id] ? 'Away' : p.roster[r.id] ? (lanes[p.squad.indexOf(r.id)] || 'Reserve') : 'Locked'}</small></span>`,
      r.id === hero ? 'chosen' : '')).join('');
    const actions = p.patrols[hero] ? button('patrol', `${HEROES[hero].name} is on patrol`) : f ? `<div class="row"><b>Level ${lv}</b><span class="muted">${f.xp} / ${90 + lv * 10} XP</span>
      ${button('train', `+1 Lv ${price('gold', meta.trainingCost(f))}`, '', p.gold < meta.trainingCost(f))}</div>
      <h3>Deploy to a lane</h3><div class="split">${p.squad.map((id, i) => button(`deploy:${i}`, `<small>${lanes[i]}</small>${HEROES[id].name}`, `column ${i === slot ? 'chosen' : ''}`, slot === i)).join('')}</div>
      ${button('loadout', `${icon('deck')} Edit ${h.name} deck`)}`
      : `<h3>Recruit ${h.name}</h3><div class="split">${['gold', 'gems'].map(currency => {
        const cost = meta.unlockCost(hero, currency);
        return button(`hire:${currency}`, `Unlock ${price(currency, cost)}`, '', p[currency] < cost);
      }).join('')}</div>`;
    showScreen('barracks', 'Barracks', `${button('patrol', icon('patrol') + 'Expeditions')}
      <div class="recruits">${recruits}</div>
      <div class="bio">${portrait(hero)}<div><h3>${h.name}</h3><p>${h.role} · ${h.range}</p>
      <p>${unit('heart', h.hp + (lv - 1) * 18)} · ${h.speed} Speed</p><p>${h.skill} Skill · ${h.morale} Morale</p></div></div>${actions}`,
    `${Object.keys(p.roster).length} of 9 recruited`, true);
  }

  function patrol() {
    const reserves = Object.keys(p.roster).filter(h => !p.squad.includes(h));
    const list = reserves.map(h => {
      const away = p.patrols[h];
      if (!away) return button(`scout:${h}`, `${badge(h)} ${HEROES[h].name} · Choose route`);
      const ready = Date.now() >= away.until;
      return `<div class="box"><div class="row"><b>${HEROES[h].name}</b>${meta.EXPEDITIONS[away.route].name}</div>
        ${ready ? button(`collect:${h}`, 'Collect rewards', 'primary') : `<p>Returns in ${timer(away.until)}</p>`}</div>`;
    }).join('');
    showScreen('patrol', 'Expeditions', `<p>Send reserves to scout for gold and a Common or Unique card. Time away from the game counts.</p>
      ${list || '<p class="muted">Recruit a fourth fighter to start a patrol.</p>'}${button('barracks', 'Barracks')}`, 'Reserve missions');
  }
  function scout(h) {
    const routes = meta.EXPEDITIONS.map((r, i) => button(`send:${h}:${i}`, `<span><b>${r.name} · ${r.duration} min</b>
      <span>${Math.round(r.unique * 100)}% Unique chance</span></span>${unit('coin', r.gold)}`, 'sale')).join('');
    panel('Choose a route', `<div class="stack"><p>${HEROES[h].name} will be unavailable until you collect the rewards.</p>${routes}</div>`, 'patrol');
  }

  function tabs(active) {
    return `<div class="split sections">${Object.entries(marketTabs).map(([id, title]) => button(id, title, active === id ? 'chosen' : '')).join('')}</div>`;
  }
  function market() {
    const slots = p.market.offers.map(o => {
      const c = BY_ID[o.id];
      return button(`inspect-offer:${o.id}`, `<small class="rarity">${c.rarity}</small>
        <b>${c.name}</b><span>${poolName(c.pool)}</span><strong>${o.sold ? 'Sold' : price('gold', o.gold)}</strong>`,
      `offer ${c.rarity}`, o.sold);
    }).join('');
    showScreen('market', 'Card market', `${tabs('market')}
      <div class="row"><h3>Rotating stock</h3>${timer(p.market.until)}</div>
      <div class="offers">${slots}</div>
      <div class="row"><h3>Refresh</h3><span>${p.tokens} tokens</span></div>
      <div class="split">${Object.entries(meta.REFRESH).map(([k, n]) => button(`refresh:${k}`, k === 'tokens' ? '1 token' : price(k, n), '', p[k] < n)).join('')}</div>
      ${button('refresh:ad', `${icon('play')} ${p.daily.usedAd ? 'Daily refresh used' : 'Free refresh · mock ad'}`, '', p.daily.usedAd)}`,
    'New stock every 12 hours', true);
  }
  function inspectOffer(id) {
    const offer = p.market.offers.find(o => o.id === id);
    if (!offer || offer.sold) return market();
    panel('Market offer', `<div class="stack">${wallet()}${cardLine(BY_ID[id], 'none', true, true)}
      ${button(`buy-card:${id}:gold`, `Buy for ${unit('coin', offer.gold)}`, '', p.gold < offer.gold)}
      ${offer.gems ? button(`buy-card:${id}:gems`, `Buy for ${unit('gem', offer.gems)}`, '', p.gems < offer.gems) : ''}</div>`, 'market');
  }
  function packs() {
    showScreen('packs', 'Pack shop', tabs('packs') + Object.entries(meta.PACKS).map(([id, pack]) =>
      `<section class="box"><h3>${pack.name}</h3><p>${pack.description}</p>
        ${button(`pack:${id}`, `${icon('chest')} Open ${price(pack.currency, pack.cost)}`, '', p[pack.currency] < pack.cost)}</section>`).join(''), 'Card packs');
  }
  function receipts(title, ids, back) {
    persist();
    panel(title, `<div class="stack">${ids.map(id => tile(id)).join('')}${button(back, 'Collect', 'primary')}</div>`, back);
  }

  function forge() {
    const name = RARITIES[tier];
    const duplicates = Object.keys(p.stock).filter(id => p.stock[id] > 1 && BY_ID[id].rarity === name);
    const rows = duplicates.map(id => {
      const spare = p.stock[id] - 1 - ingredients.filter(key => key === id).length;
      const stars = p.stars[id] || 1;
      return `<div class="box ${name}"><div class="row"><strong class="rarity">${BY_ID[id].name}</strong><b>★${stars} · ${spare} spare</b></div>
        <div class="split">${tier < 3 ? button(`add-copy:${id}`, '+ Fuse', '', !spare || ingredients.length >= 3) : ''}
        ${button(`star:${id}`, stars === 5 ? 'Max' : 'Star up', '', !spare || stars === 5 || !meta.equipped(p, id))}
        ${button(`salvage:${id}`, `Sell ${unit('coin', meta.PRICES[tier] / 5)}`, '', !spare)}</div></div>`;
    }).join('');
    showScreen('forge', 'Card forge', `<p class="muted">Keep your first copy. Fuse 3 spares of a rarity, or spend 1 matching spare to give an equipped card +5% Attack and Shield. Max ★5.</p>
      <div class="split sections">${RARITIES.map((r, i) => button(`rarity:${i}`, r, tier === i ? 'chosen' : '')).join('')}</div>
      ${tier < 3 ? `<div class="row">${button('undo-copy', icon('undo') + ' Undo', '', !ingredients.length)}${button('fuse', `Fuse ${ingredients.length}/3 → ${RARITIES[tier + 1]}`, '', ingredients.length !== 3)}</div>` : ''}
      ${ingredients.length ? `<p>${ingredients.map(id => BY_ID[id].name).join(' · ')}</p>` : ''}
      ${rows || `<p class="muted">No spare ${name} cards. Find copies in the Market or in victory loot.</p>`}`, `${Object.keys(p.stock).length} / 120 collected`, true);
  }
  function bounties() {
    const tasks = p.daily.tasks.map(t => `<div class="box"><b>${t.text}</b>
      <progress value="${t.count}" max="${t.goal}"></progress><div class="row">${t.count} / ${t.goal}
      ${button(`bounty:${t.id}`, t.claimed ? 'Claimed' : `${unit('gem', meta.bountyGems(p))} + 1 token`, '', t.claimed || t.count < t.goal)}</div></div>`).join('');
    showScreen('bounties', 'Daily bounties', `<div class="row">Streak ×${(meta.bountyGems(p) / 10).toFixed(1)} ${timer(p.daily.until)}</div>
      ${tasks}<h3>Achievements</h3>
      ${meta.MILESTONES.map((a, i) => `<div class="row">${a.title}${button(`milestone:${i}`, p.achievements.includes(i) ? 'Claimed' : unit('gem', 30), '', p.achievements.includes(i) || !a.done(p))}</div>`).join('')}`,
    `${p.streak} day streak`);
  }

  function sale(id) {
    const item = meta.offerFor(p, id);
    if (!item) return '';
    const desc = id === 'season' ? 'Unlock premium rewards for the current season.' : item.skin ? 'Cosmetic' : contents(item);
    return button(`simulate:${id}`, `<span><b>${item.name}</b><span>${desc}${item.double ? ' · First 2×' : ''}</span></span><strong>$${item.price}</strong>`, 'sale');
  }
  function store() {
    const owned = Object.keys(p.cosmetics);
    showScreen('store', 'Prototype store', `${tabs('store')}<p class="muted">All prices are simulated. No real purchases.</p>
      ${sale('bundle')}${sale('season')}<h3>Gem packs</h3>${['pouch', 'box', 'chest', 'vault', 'treasury'].map(sale).join('')}
      <h3>Cosmetics</h3>${['starlit', 'comet', 'eclipse'].map(sale).join('')}
      ${owned.map(id => {
        const item = meta.STYLES[id];
        return button(`style:${id}`, `${item.name} · ${p.skins[item.slot] === id ? 'Equipped' : 'Equip'}`, p.skins[item.slot] === id ? 'chosen' : '');
      }).join('')}`, 'Simulated offers');
  }
  function confirm(id) {
    const item = meta.offerFor(p, id);
    if (!item) return store();
    panel('Prototype: no real purchase', `<div class="stack"><h3>${item.name} · $${item.price}</h3>
      <p>${id === 'season' ? 'Activate the premium track for this season.' : contents(item)}</p>
      ${button(`grant:${id}`, 'Confirm', 'primary')}${button(id === 'season' ? 'season' : 'store', 'Cancel')}</div>`, 'store');
  }
  function season() {
    const s = p.season;
    const rows = meta.TRACK.map((t, i) => `<section class="box"><small>${t.wins} wins</small><div class="split">
      ${['free', 'premium'].map(lane => {
        const claimed = s.claimed.includes(`${i}-${lane}`);
        return button(`tier:${i}:${lane}`, `<small>${lane}</small><span>${claimed ? 'Claimed' : contents(t[lane])}</span>`,
          'column', claimed || s.wins < t.wins || (lane === 'premium' && !s.premium));
      }).join('')}</div></section>`).join('');
    showScreen('season', 'Tactician’s Season Track', `${tabs('season')}
      <div class="row">${s.wins} wins · ${Math.ceil((s.until - Date.now()) / 86400000)} days left</div>${sale('season')}${rows}`,
    s.premium ? 'Premium active' : 'Free track · 30 days');
  }
  const screens = { market, packs, store, season, forge, barracks, bounties, patrol };
  function tick() {
    const changed = meta.clock(p);
    if (changed) {
      persist();
      if (screen && $('sheet').open && $('sheet').dataset.camp === screen) screens[screen]();
    }
    for (const timer of document.querySelectorAll('dialog[open] time')) {
      if (screen === 'patrol' && +timer.dataset.until <= Date.now()) return patrol();
      timer.textContent = remaining(+timer.dataset.until);
    }
  }
  function act(key, value, more) {
    if (!meta.builderOpen(p)) return;
    if (Object.hasOwn(screens, key)) {
      if (meta.clock(p)) persist();
      if (key === 'forge') ingredients = [];
      screens[key]();
      return;
    }
    switch (key) {
      case 'fighter': barracks(value); break;
      case 'scout': scout(value); break;
      case 'send': update(meta.dispatch(p, value, +more), patrol, 'Patrol started'); break;
      case 'collect': {
        const reward = meta.collectPatrol(p, value);
        if (reward) receipts(`+${reward.gold} gold`, [reward.card], 'patrol');
        break;
      }
      case 'hire': update(meta.unlock(p, currentHero, value), barracks, 'Fighter recruited'); break;
      case 'train': update(meta.train(p, currentHero), barracks, '+18 max HP'); break;
      case 'deploy': update(meta.deploy(p, currentHero, +value), barracks); break;
      case 'loadout': decks(currentHero); break;
      case 'inspect-offer': inspectOffer(value); break;
      case 'buy-card': update(meta.purchaseCard(p, value, more), market, 'Card collected'); break;
      case 'refresh': {
        const reroll = () => update(meta.refresh(p, value), market, 'Stock refreshed');
        if (value === 'ad') ad('Market refresh', reroll);
        else reroll();
        break;
      }
      case 'pack': {
        const ids = meta.openPack(p, value);
        if (ids) receipts(meta.PACKS[value].name, ids, 'packs');
        break;
      }
      case 'rarity': tier = +value; ingredients = []; forge(); break;
      case 'add-copy': ingredients.push(value); forge(); break;
      case 'undo-copy': ingredients.pop(); forge(); break;
      case 'star': update(meta.starUp(p, value), forge, 'Star up · +5%'); break;
      case 'salvage': update(meta.salvage(p, value), forge, 'Spare sold'); break;
      case 'fuse': {
        const fused = meta.fuse(p, ingredients);
        ingredients = [];
        if (fused) receipts('Fusion complete', [fused], 'forge');
        break;
      }
      case 'bounty': update(meta.claimBounty(p, value), bounties, 'Bounty claimed'); break;
      case 'milestone': update(meta.claimMilestone(p, +value), bounties, 'Reward claimed'); break;
      case 'simulate': confirm(value); break;
      case 'grant': update(meta.simulatePurchase(p, value), value === 'season' ? season : store, 'Prototype reward granted'); break;
      case 'tier': update(meta.claimTier(p, +value, more), season, 'Reward claimed'); break;
      case 'style': meta.toggleStyle(p, value); persist(); store(); break;
    }
  }
  return { act, tick };
}
