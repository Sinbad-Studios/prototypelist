import {
  BONUS_CHOICES, CHAPTERS, COMBOS, DIRECTIONS, ENEMIES, EXCHANGES, GEM_REROLL_COST,
  ROOMS, SIZE, TALENTS, UPGRADES, chapterFor, chapterUnlocked, latestChapter, xpRequired,
} from './config.js?v=4';
import { at, same } from './grid.js';
import { talentCost } from './save.js?v=4';

// Cell order in the six-column, five-row UI icon sheet.
const icons = [
  'coin', 'gem', 'heart', 'swords', 'shield', 'crown', 'chest', 'skull', 'potion', 'flame', 'bolt', 'burst',
  'push', 'moon', 'book', 'pause', 'gear', 'play', 'back', 'shop', 'star', 'ad', 'right', 'up',
  'down', 'left', 'close', 'check',
];

const icon = name => {
  const index = icons.indexOf(name);
  if (index < 0) return '';
  return `<i class="icon icon-${name}" aria-hidden="true" style="--ix:${index % 6 * 20}%;--iy:${Math.floor(index / 6) * 25}%"></i>`;
};
const amount = value => new Intl.NumberFormat('en-US').format(value);
const disabled = value => value ? ' disabled' : '';
const button = (label, action, { id, style = '', off = false, aria = '' } = {}) =>
  `<button type="button" class="button ${style}" data-action="${action}"${id === undefined ? '' : ` data-id="${id}"`}${aria ? ` aria-label="${aria}"` : ''}${disabled(off)}>${label}</button>`;

const wallet = profile => `
  <div class="wallet" aria-label="Wallet">
    <span class="wallet-piece gold" aria-label="${amount(profile.gold)} gold">${icon('coin')} ${amount(profile.gold)}</span>
    <span class="wallet-piece gems" aria-label="${amount(profile.gems)} gems">${icon('gem')} ${amount(profile.gems)}</span>
  </div>`;

const back = () => button(icon('back'), 'menu', { style: 'square secondary', aria: 'Main menu' });
const bar = (type, value, max, label) =>
  `<progress class="meter meter-${type}" value="${value}" max="${max}" aria-label="${label}"></progress>`;

export function renderMenu(profile) {
  const chapter = latestChapter(profile);
  return `<section class="menu-screen" aria-labelledby="wordmark">
    <div class="cover-art" role="img" aria-label="A silver knight and a green slime stand beneath a torchlit stone arch"></div>
    <header class="menu-header">
      ${wallet(profile)}
      ${button(icon('gear'), 'settings', { style: 'square secondary', aria: 'Settings' })}
    </header>
    <div class="title-lockup">
      <h1 id="wordmark">Deadstep</h1>
    </div>
    <div class="menu-actions">
      <div class="chapter-card parchment">
        <div class="chapter-crest">${icon(chapter.icon)}</div>
        <div class="chapter-name"><p>Chapter ${chapter.numeral}</p><h2>${chapter.name}</h2></div>
        <div class="chapter-record"><span>Best room</span><strong>${profile.bestRooms[chapter.id] || '—'} / ${chapter.rooms}</strong></div>
      </div>
      ${button(`Enter Dungeon ${icon('right')}`, 'play', { id: chapter.id, style: 'primary play-button' })}
      <nav class="menu-secondary" aria-label="Main menu">
        ${button(`${icon('book')} Chapters`, 'chapters', { style: 'secondary' })}
        ${button(`${icon('shield')} Talents`, 'talents', { style: 'secondary' })}
        ${button(`${icon('shop')} Shop`, 'shop', { style: 'secondary' })}
      </nav>
    </div>
  </section>`;
}

function subpage(title, profile, content) {
  return `<section class="subpage" aria-labelledby="screen-title">
    <header class="sub-header">${back()}<h1 id="screen-title">${title}</h1>${wallet(profile)}</header>
    <div class="sub-body parchment">${content}</div>
  </section>`;
}

export function renderChapters(profile) {
  const entries = CHAPTERS.map((chapter, index) => {
    const unlocked = chapterUnlocked(profile, index);
    const cleared = profile.completedChapters.includes(chapter.id);
    const best = profile.bestRooms[chapter.id] ?? 0;
    return `<article class="campaign-card">
      <div class="campaign-heading">
        <div class="card-icon">${icon(unlocked ? chapter.icon : 'shield')}</div>
        <div class="campaign-title"><p>Chapter ${chapter.numeral} · ${chapter.rooms} rooms</p><h2>${chapter.name}</h2></div>
      </div>
      <p class="campaign-description">${chapter.description}</p>
      <div class="campaign-footer">
        <p>${cleared ? `${icon('check')} Cleared` : unlocked ? `Best room ${best || '—'} / ${chapter.rooms}` : `Clear ${CHAPTERS[index - 1].name} to unlock`}</p>
        ${unlocked ? button(`Play ${icon('right')}`, 'play', { id: chapter.id, style: 'secondary', aria: `Play ${chapter.name}` }) : ''}
      </div>
    </article>`;
  }).join('');
  return subpage('Chapters', profile, `<div class="campaign-list">${entries}</div>`);
}

export function renderTalents(profile, busy) {
  const rows = Object.entries(TALENTS).map(([id, talent]) => {
    const level = profile.talents[id] ?? 0;
    const maxed = level >= talent.max;
    const cost = talentCost(level);
    return `<article class="store-card">
      <div class="card-icon">${icon(talent.icon)}</div>
      <div class="card-copy"><h2>${talent.name}</h2><p>${talent.text}</p>
        <div class="rank" aria-label="Level ${level} of ${talent.max}">${Array.from({ length: talent.max }, (_, index) => `<span class="${index < level ? 'filled' : ''}"></span>`).join('')}</div>
      </div>
      ${button(maxed ? 'Maxed' : `${icon('coin')} ${amount(cost)}`, 'buyTalent', {
        id, style: 'secondary cost-button', off: busy || maxed || profile.gold < cost, aria: maxed ? `${talent.name} maxed` : `Upgrade ${talent.name} for ${amount(cost)} gold`,
      })}
    </article>`;
  }).join('');
  return subpage('Talents', profile, `<p class="page-note">Permanent upgrades take effect at the start of your next run.</p>${rows}`);
}

export function productRewards(product) {
  if (product.id === 'remove_ads') return 'Skip interstitials. Optional rewarded ads stay available.';
  return [
    product.gold ? `${amount(product.gold)} gold` : '',
    product.gems ? `${amount(product.gems)} gems` : '',
  ].filter(Boolean).join(' + ');
}

export function renderShop(store, iap, busy) {
  const products = iap.getProducts();
  const productCard = product => {
    const owned = iap.isProductOwned(product.id);
    return `<article class="store-card">
      <div class="card-icon">${icon(product.icon)}</div>
      <div class="card-copy"><h3>${product.name}</h3><p>${productRewards(product)}</p></div>
      ${button(owned ? 'Purchased' : `${product.price} <small>Simulate</small>`, 'product', {
        id: product.id, style: 'secondary cost-button', off: owned || busy,
        aria: owned ? `${product.name} purchased` : `Simulate purchase of ${product.name} for ${product.price}`,
      })}
    </article>`;
  };
  const daily = [['gold', '100 Gold', 'coin'], ['gems', '10 Gems', 'gem']].map(([id, label, symbol]) => {
    const available = store.dailyAvailable(id);
    return `<article class="store-card">
      <div class="card-icon">${icon(symbol)}</div>
      <div class="card-copy"><h3>Free ${label}</h3><p>Available daily</p></div>
      ${button(available ? `${icon('ad')} Watch Ad` : 'Claimed', 'daily', { id, style: 'secondary', off: busy || !available })}
    </article>`;
  }).join('');
  const exchange = EXCHANGES.map(offer => `<article class="store-card">
    <div class="card-icon">${icon('coin')}</div><div class="card-copy"><h3>${amount(offer.gold)} Gold</h3></div>
    ${button(`${icon('gem')} ${offer.gems}`, 'exchange', { id: offer.gems, style: 'secondary cost-button', off: busy || store.profile.gems < offer.gems, aria: `Exchange ${offer.gems} gems for ${amount(offer.gold)} gold` })}
  </article>`).join('');
  return subpage('Shop', store.profile, `
    <p class="shop-notice">${icon('shield')} All purchases are simulated. No real money is charged.</p>
    <h2 class="section-title">Free Rewards</h2>${daily}
    <h2 class="section-title">Starter Pack</h2>${productCard(products[0])}
    <h2 class="section-title">Gem Packs</h2>${products.filter(product => product.id.startsWith('gems_')).map(productCard).join('')}
    <h2 class="section-title">Gold Packs</h2>${products.filter(product => product.id.startsWith('gold_')).map(productCard).join('')}
    <h2 class="section-title">Currency Exchange</h2>${exchange}
    <h2 class="section-title">Remove Ads</h2>${productCard(products.at(-1))}
    ${button('Restore Purchases', 'restore', { style: 'secondary wide restore', off: busy })}
  `);
}

function settingRow(id, label, checked, busy, description = '') {
  return `<div class="setting-row">
    <div>${label}${description ? `<p id="${id}-description" class="setting-description">${description}</p>` : ''}</div>
    <button type="button" class="switch" data-action="setting" data-id="${id}" role="switch" aria-label="${label}" aria-checked="${checked}"${description ? ` aria-describedby="${id}-description"` : ''}${disabled(busy)}><span></span></button>
  </div>`;
}

function simulationControls(simulation, busy) {
  const select = (id, label, choices, value) => `<label>${label} <select id="${id}"${disabled(busy)}>${choices.map(([key, name]) =>
    `<option value="${key}"${value === key ? ' selected' : ''}>${name}</option>`).join('')}</select></label>`;
  return `<div class="dev-panel">
    ${select('test-ad', 'Ad outcome', [['completed', 'Completed'], ['failed', 'Failed'], ['unavailable', 'Unavailable']], simulation.ad)}
    ${select('test-purchase', 'Purchase outcome', [['success', 'Successful'], ['canceled', 'Canceled'], ['failed', 'Failed'], ['owned', 'Already owned'], ['unavailable', 'Unavailable']], simulation.purchase)}
  </div>`;
}

export function renderSettings(profile, simulation, busy) {
  const settings = [
    ['music', 'Music', profile.settings.music],
    ['sound', 'Sound Effects', profile.settings.sound],
    ['shake', 'Screen Shake', profile.settings.shake],
    ['debug', 'Debug Mode', Boolean(simulation), 'Test simulated ads, purchases, and run skills.'],
  ];
  const rows = settings.map(([id, label, checked, description]) => settingRow(id, label, checked, busy, description)).join('');
  return subpage('Settings', profile, `${rows}
    ${simulation ? `<section><h2 class="section-title">Simulation Test Controls</h2>${simulationControls(simulation, busy)}</section>` : ''}
    ${button('How to Play', 'help', { style: 'secondary wide restore' })}
  `);
}

const coordinates = point => `--x:${point.x};--y:${point.y}`;

function renderTile(tile, run, warning, torch) {
  const fire = run.room.fire.some(point => same(point, tile));
  const enemy = run.enemyAt(tile);
  const hero = same(run.player, tile);
  const room = ROOMS[tile.destination === 'victory' ? 'boss' : tile.destination];
  const label = room ? `${room.name} door${tile.locked ? ', locked' : ''}` : {
    wall: 'Wall', entrance: 'Inactive entrance', floor: 'Floor', trap: 'Spikes', gold: 'Gold', potion: 'Potion',
  }[tile.kind];
  const content = {
    door: room ? `<span class="portal"><span class="door-sigil">${icon(tile.locked ? 'shield' : room.icon)}</span></span>` : '',
    trap: '<span class="spikes" aria-hidden="true"></span>',
    gold: '<span class="loot loot-gold" aria-hidden="true"></span>',
    potion: '<span class="loot loot-potion" aria-hidden="true"></span>',
    entrance: '<span class="entrance-mark" aria-hidden="true"></span>',
    wall: torch ? '<span class="wall-torch" aria-hidden="true"></span>' : '',
  }[tile.kind] ?? '';
  return `<div role="gridcell" class="tile tile-${tile.kind} ${room ? `door-${tile.destination === 'victory' ? 'boss' : tile.destination}` : ''}${tile.locked ? ' locked' : ''}${warning ? ` warning warning-${warning}` : ''}${fire ? ' burning' : ''}" aria-label="${[label, hero ? 'Knight' : enemy?.name, warning ? 'Attack incoming' : '', fire ? 'Fire' : ''].filter(Boolean).join(', ')}" title="${label}">${content}</div>`;
}

function entitySprite(actor, events, animate) {
  const kind = actor.type ?? 'knight';
  const boss = ENEMIES[kind]?.boss;
  const move = animate && events.find(event => event.type === 'move' && event.entity === actor.id);
  const attack = animate && events.find(event => event.type === 'attack' && event.entity === actor.id);
  const hit = animate && events.some(event => event.type === 'damage' && event.target === actor.id);
  const motion = move ? `;--dx:${move.from.x - actor.x};--dy:${move.from.y - actor.y}` : attack ? `;--dx:${attack.direction.x};--dy:${attack.direction.y}` : '';
  return `<span class="entity entity-${kind}${boss ? ' entity-boss' : ''}${move ? ' moving' : attack ? ' attacking' : ''}${hit ? ' hit' : ''}" style="${coordinates(actor)}${motion}">
    ${kind === 'king' ? `<span class="king-crown">${icon('crown')}</span>` : ''}
    <img src="./assets/${kind === 'king' ? 'slime' : kind}.png" alt="" draggable="false">
    ${actor.warning ? '<span class="warning-mark">!</span>' : ''}
    ${actor.type && actor.maxHp > 1 && !boss ? `<span class="enemy-life"><span style="width:${100 * actor.hp / actor.maxHp}%"></span></span>` : ''}
  </span>`;
}

function effects(events) {
  const result = [];
  const coordinateStack = new Map();
  for (const event of events) {
    if (['damage', 'heal', 'gold'].includes(event.type)) {
      const key = at(event.point);
      const index = coordinateStack.get(key) ?? 0;
      coordinateStack.set(key, index + 1);
      const label = event.type === 'damage' ? `−${event.amount}` : `+${event.amount}${event.type === 'gold' ? ' ●' : ''}`;
      result.push(`<span class="effect float float-${event.type}" style="${coordinates(event.point)};--stack:${index}">${label}</span>`);
    } else if (event.type === 'death') {
      result.push(`<span class="effect fade-death" style="${coordinates(event.point)}"><img src="./assets/${event.enemy === 'king' ? 'slime' : event.enemy}.png" alt=""></span>`);
    } else if (['blast', 'spark', 'spikes', 'charge', 'slam'].includes(event.type)) {
      for (const point of event.points ?? [event.point]) {
        result.push(`<span class="effect effect-${event.type}" style="${coordinates(point)}"></span>`);
      }
    }
  }
  return result.join('');
}

function renderBoard(run, animate, shake, warnings) {
  const events = animate ? run.events : [];
  const combo = events.find(event => event.type === 'combo');
  const cleared = events.some(event => event.type === 'clear');
  const shaking = shake && events.some(event => ['blast', 'slam', 'charge'].includes(event.type) || event.target === 'player');
  const entering = events.some(event => event.type === 'room');
  return `<div class="board-shell${shaking ? ' shake' : ''}${entering ? ' entering' : ''}" id="swipe-board">
    <div class="board" role="grid" aria-label="Dungeon board" aria-rowcount="${SIZE}" aria-colcount="${SIZE}">
      ${Array.from({ length: SIZE }, (_, row) => `<div class="board-row" role="row">${run.room.tiles.slice(row * SIZE, (row + 1) * SIZE).map(tile => {
        const index = at(tile);
        const below = run.room.tiles[index + SIZE];
        const torch = tile.kind === 'wall' && below && below.kind !== 'wall';
        return renderTile(tile, run, warnings.get(index), torch);
      }).join('')}</div>`).join('')}
    </div>
    <div class="entity-layer" aria-hidden="true">
      ${[...run.room.enemies, run.player].map(actor => entitySprite(actor, events, animate)).join('')}
      ${effects(events)}
    </div>
    ${combo || cleared ? `<div class="combat-message" role="status">${combo ? `<strong>${combo.label}</strong><span>${combo.multiplier}× kill gold</span>` : '<strong>Room Cleared</strong>'}${combo && cleared ? '<span>Room cleared</span>' : ''}</div>` : ''}
  </div>`;
}

function roomHint(run, warnings) {
  if (warnings.size) return 'Marked tiles will be hit next turn.';
  if (run.room.type === 'boss') return run.chapter.bossHint;
  if (run.chapterId === CHAPTERS[0].id && run.room.number === 1) {
    if (run.turn === 0) return 'Swipe the board or tap an arrow to move.';
    if (!run.room.cleared) return 'Step toward a slime to attack it.';
    return 'Step onto a door to enter the next room.';
  }
  if (run.room.number === 4 && run.room.enemies.some(enemy => enemy.type === 'bomb')) return 'Bomb Slimes explode when defeated or after they flash.';
  if (run.room.number === 7 && run.room.enemies.some(enemy => enemy.type === 'charger')) return 'Chargers warn you before they attack in a straight line.';
  return 'Step onto a door to advance. You can leave enemies behind.';
}

export function renderGame(run, profile, { animate = false, locked = false } = {}) {
  const chapter = run.chapter;
  const boss = run.room.enemies.find(enemy => enemy.type === chapter.boss);
  const doors = [...run.room.doors].sort((first, second) => first.edge - second.edge);
  const upgrades = Object.entries(run.upgrades);
  const warnings = run.telegraphs();
  return `<section class="game-screen" data-chapter="${chapter.id}" aria-label="${chapter.name} dungeon">
    <div class="game-top">
      <header class="game-header">
        <div class="hero-portrait" aria-hidden="true"><img src="./assets/knight.png" alt="" draggable="false"></div>
        <div class="game-location"><h1>${chapter.name}</h1><p class="room-count">Room <strong>${run.room.number} <span>/ ${chapter.rooms}</span></strong></p></div>
        ${button(icon('pause'), 'pause', { style: 'square secondary', aria: 'Pause', off: locked })}
      </header>
      <div class="run-hud">
        <div class="hud-health"><span>${icon('heart')} <strong>${run.player.hp}<span>/${run.player.maxHp}</span></strong></span>
          ${bar('hp', run.player.hp, run.player.maxHp, `Health ${run.player.hp} of ${run.player.maxHp}`)}</div>
        <div class="hud-xp"><span>Level <strong>${run.level}</strong></span>${bar('xp', run.xp, xpRequired(run.level), 'Experience')}</div>
        <div class="run-wallet" aria-label="${amount(run.gold)} run gold">${icon('coin')} <strong>${amount(run.gold)}</strong></div>
      </div>
    </div>
    <div class="game-stage">
      ${boss ? `<div class="boss-banner">${icon('crown')} <strong>${boss.name}</strong> ${bar('boss', boss.hp, boss.maxHp, `${boss.name} health`)} <span>${boss.hp}/${boss.maxHp}</span></div>` : ''}
      ${renderBoard(run, animate, profile.settings.shake, warnings)}
      <div class="room-meta${warnings.size ? ' room-danger' : ''}">
        <p class="room-hint">${roomHint(run, warnings)}</p>
        <div class="door-legend" aria-label="Doors">${doors.map(door => {
          const key = door.destination === 'victory' ? 'boss' : door.destination;
          const room = ROOMS[key];
          const description = door.destination === 'victory' ? 'Chapter exit' : key === 'boss' ? `Face the ${ENEMIES[chapter.boss].name}.` : room.description;
          return `<span class="door-tag door-${key}" title="${description}">${icon(door.locked ? 'shield' : room.icon)} ${DIRECTIONS[door.edge].name} <b>${door.locked ? 'Locked' : room.name}</b></span>`;
        }).join('')}</div>
      </div>
    </div>
    <div class="control-dock">
      <nav class="move-controls" aria-label="Movement">${['up', 'right', 'down', 'left'].map((symbol, id) =>
        button(icon(symbol), 'move', { id, style: 'secondary move-key', aria: `Move ${DIRECTIONS[id].name.toLowerCase()}` })).join('')}</nav>
      <div class="run-details">
        <div class="turn-stat"><span class="eyebrow">Turn</span><strong>${run.turn}</strong></div>
        ${upgrades.length ? `<div class="upgrade-strip"><span class="eyebrow">Active upgrades</span>
          <div class="upgrade-chips">${upgrades.map(([id, level]) => `<span title="${UPGRADES[id].text}">${icon(UPGRADES[id].icon)} ${UPGRADES[id].name} <b>${level}</b></span>`).join('')}</div>
        </div>` : ''}
      </div>
    </div>
  </section>`;
}

export function renderResults(run, profile, claim, busy) {
  const chapter = chapterFor(run.chapterId);
  const won = run.status === 'victory';
  const first = won && (claim?.gems || !profile.completedChapters.includes(chapter.id));
  const next = won && claim ? CHAPTERS[CHAPTERS.indexOf(chapter) + 1] : null;
  const combo = COMBOS[Math.min(run.highestCombo, 5)];
  const stats = [
    ['Room Reached', `${run.room.number} / ${chapter.rooms}`], ['Monsters Defeated', run.kills],
    ['Turns Taken', run.turn], ['Highest Combo', combo ? `${run.highestCombo} · ${combo.name}` : '—'], ['Final Level', run.level],
  ];
  return `<section class="results-screen panel" aria-labelledby="result-title">
    <div class="result-emblem ${won ? 'won' : ''}">${icon(won ? 'crown' : 'skull')}</div>
    <p class="eyebrow">${chapter.name}</p><h1 id="result-title">${won ? 'Victory!' : 'Defeat'}</h1>
    <div class="results-ledger parchment">
      <dl class="result-stats">${stats.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="reward-summary">
        <div><span>Gold Earned</span><strong>${icon('coin')} ${amount(run.gold)}</strong></div>
        ${claim && claim.gold > run.gold ? `<div><span>Advertisement Bonus</span><strong>${icon('coin')} ${amount(claim.gold - run.gold)}</strong></div>` : ''}
        ${claim && claim.gold > run.gold ? `<div><span>Total Gold</span><strong>${icon('coin')} ${amount(claim.gold)}</strong></div>` : ''}
        ${first ? `<div><span>First Chapter Clear</span><strong>${icon('gem')} ${chapter.firstClearGems}</strong></div>` : ''}
      </div>
    </div>
    <div class="stack-actions">
      ${claim ? `<p class="claimed-label">${icon('check')} Rewards claimed</p>
        ${next ? button(`Enter ${next.name}`, 'play', { id: next.id, style: 'primary wide', off: busy }) : ''}
        ${button('Play Again', 'play', { id: chapter.id, style: next ? 'secondary wide' : 'primary wide', off: busy })}
        ${button('Return to Main Menu', 'menu', { style: 'secondary wide', off: busy })}` :
    `${button('Claim Rewards', 'claim', { style: 'primary wide', off: busy })}
        ${button(`${icon('ad')} Watch Ad to Claim 2× Gold`, 'claimDouble', { style: 'secondary wide', off: busy })}`}
    </div>
  </section>`;
}

const modal = (title, content, symbol) => `<div class="dialog-body">
  <header class="dialog-heading">
    <div class="dialog-emblem">${icon(symbol)}</div>
    <h2 id="dialog-title">${title}</h2>
  </header>
  ${content}</div>`;

export function renderDialog(state, store, run, ad, busy, simulation) {
  switch (state.type) {
    case 'levelUp': {
      const cards = run.levelUp.choices.map(id => {
        const upgrade = UPGRADES[id] ?? BONUS_CHOICES[id];
        const level = run.upgrades[id] ?? 0;
        return button(`<span class="card-icon">${icon(upgrade.icon)}</span>
          <span class="card-copy"><strong>${upgrade.name}</strong><span class="upgrade-description">${upgrade.text}</span>
            ${UPGRADES[id] ? `<span class="upgrade-level">Lv. ${level} → ${level + 1}</span>` : ''}
          </span><span class="upgrade-arrow">${icon('right')}</span>`, 'upgrade', { id, style: 'upgrade-card', off: busy });
      }).join('');
      return modal('Choose an Upgrade', `<div class="upgrade-options parchment">${cards}</div>
        <div class="reroll-actions">
          ${button(`${icon('ad')} Reroll with Ad`, 'adReroll', { style: 'secondary', off: busy || run.levelUp.rerolled })}
          ${button(`${icon('gem')} Reroll · ${GEM_REROLL_COST} Gems`, 'gemReroll', { style: 'secondary', off: busy || run.levelUp.rerolled || store.profile.gems < GEM_REROLL_COST })}
        </div>
        ${run.levelUp.rerolled ? '<p class="modal-note">Reroll used for this level.</p>' : ''}`, 'bolt');
    }
    case 'revive':
      return modal('You Died!', `<p>Room ${run.room.number} of ${run.chapter.rooms} · Recover ${Math.ceil(run.player.maxHp / 2)} HP and keep your progress.</p>
        <div class="stack-actions">${button(`${icon('ad')} Watch Ad to Revive`, 'revive', { style: 'primary wide', off: busy })}
        ${button('End Run', 'end', { style: 'secondary wide', off: busy })}</div>`, 'skull');
    case 'pause':
      return modal('Paused', `<div class="stack-actions">
        ${button(`${icon('play')} Resume`, 'resume', { style: 'primary wide' })}
        ${button(`${icon('book')} How to Play`, 'help', { style: 'secondary wide' })}
        ${button(`${icon('gear')} Debug`, 'runDebug', { style: 'secondary wide' })}
        ${button(`${icon('close')} End Run`, 'abandon', { style: 'secondary wide' })}
      </div>`, 'pause');
    case 'runDebug': {
      const skill = UPGRADES[state.skill];
      const rank = run.upgrades[state.skill] ?? 0;
      const maxed = rank >= skill.max;
      const choices = Object.entries(UPGRADES).map(([id, upgrade]) =>
        `<option value="${id}"${id === state.skill ? ' selected' : ''}>${upgrade.name} · ${run.upgrades[id] ?? 0}/${upgrade.max}</option>`).join('');
      return modal('Run Debug', `<div class="debug-skills parchment">
        ${settingRow('debug', 'Debug Mode', Boolean(simulation), busy, 'Enable skill and simulation controls.')}
        ${simulation ? `<div class="debug-skill-picker">
          <label for="debug-skill">Skill</label>
          <select id="debug-skill"${disabled(busy)}>${choices}</select>
          <p class="debug-rank" role="status">Rank ${rank} of ${skill.max}</p>
          <p class="debug-skill-description">${skill.text}</p>
          ${button(maxed ? 'Max Rank' : rank ? 'Level Up Skill' : 'Add Skill', 'debugUpgrade', { style: 'primary wide', off: busy || maxed })}
        </div>
        <details class="debug-simulation"><summary>Ad and purchase tests</summary>${simulationControls(simulation, busy)}</details>` : ''}
      </div>
      <div class="stack-actions">${button(`${icon('back')} Back to Pause`, 'closeRunDebug', { style: 'secondary wide' })}</div>`, 'gear');
    }
    case 'abandon':
      return modal('End this run?', `<p>You can still claim the gold you’ve earned.</p><div class="stack-actions">
        ${button('Keep Playing', 'resume', { style: 'primary wide' })}
        ${button('End Run', 'end', { style: 'secondary wide' })}
      </div>`, 'skull');
    case 'help':
      return modal('How to Play', `<ul class="help-list">
        <li>Swipe or drag on the board, press WASD or the arrow keys, or use the movement buttons.</li>
        <li>Step toward a monster to attack. Enemies act after each move or attack.</li>
        <li>Watch marked tiles. Bomb Slimes explode around themselves, and Chargers attack along a fixed line. Both can hit other monsters.</li>
        <li>Collect gold and potions. Spikes hurt any character that steps onto them.</li>
        <li>Choose a door to advance. You can leave standard rooms while enemies are alive.</li>
      </ul>${button('Back', 'closeHelp', { style: 'primary wide' })}`, 'book');
    case 'ad':
      return modal('Simulated Advertisement', `<p>${state.label}</p>
        <div class="ad-art" aria-hidden="true"><img src="./assets/slime.png" alt=""><span>✧</span></div>
        <progress class="meter meter-ad" id="ad-progress" value="0" max="${ad?.duration ?? 1}" aria-label="Advertisement countdown"></progress>
        <p class="ad-time" id="ad-time"></p>
        <div class="stack-actions">
          ${button(ad?.placementId === 'interstitial' ? 'Continue' : 'Claim Reward', 'finishAd', { style: 'primary wide', off: true })}
          ${ad?.placementId === 'interstitial' ? '' : button('Cancel', 'cancelAd', { style: 'secondary wide' })}
        </div>`, 'ad');
    case 'product':
      return modal(state.product.name, `<p>${productRewards(state.product)}</p>
        <p class="simulation-note">Simulated price ${state.product.price}. No real money will be charged.</p>
        <div class="stack-actions">${button('Confirm Simulated Purchase', 'confirmPurchase', { style: 'primary wide' })}
        ${button('Cancel', 'cancelPurchase', { style: 'secondary wide' })}</div>`, state.product.icon);
    case 'purchasePending':
      return modal('Processing Purchase', '<p class="processing" role="status">Simulating your transaction…</p>', 'gem');
    case 'exchange':
      return modal('Exchange Gems', `<p>Spend ${state.offer.gems} gems to receive ${amount(state.offer.gold)} gold?</p>
        <div class="stack-actions">${button('Confirm Exchange', 'confirmExchange', { style: 'primary wide', off: busy })}
        ${button('Cancel', 'close', { style: 'secondary wide', off: busy })}</div>`, 'coin');
    default:
      return '';
  }
}
