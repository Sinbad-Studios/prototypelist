import { BY_ID, CARDS, HEROES, canEquip, poolName } from './cards.js';
import { advantage, createBattle, effectiveSkill, effectiveSpeed, focusPart, levelOf, planningView, quote, resolveRound, secondChance, starMult, suddenDeath, turnOrder } from './engine.js';
import { choosePlan } from './ai.js';
import { Stage, actionLabel } from './render3d.js';
import { banner, icon, portrait } from './art.js';
import { camp } from './camp.js';
import * as meta from './meta.js';

const $ = id => document.getElementById(id);
const sheet = $('sheet'), hand = $('hand');
const lanes = ['Front', 'Mid', 'Back'];
const amount = n => n.toLocaleString('en-US');
const unit = (name, value) => `<span class="unit ${name}">${icon(name, 17)}${amount(value)}</span>`;
const button = (action, label, style = '', disabled = false) =>
  `<button data-do="${action}" class="${style}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const tool = (action, mark, label, disabled = false) =>
  `<button data-do="${action}" aria-label="${label}" title="${label}" class="tool" ${disabled ? 'disabled' : ''}>${icon(mark, 22)}</button>`;
const badge = (hero, enemy = false) => `<span class="medal ${enemy ? 'enemy' : ''}">${portrait(hero, enemy)}</span>`;
const heroName = hero => HEROES[hero].name;
const wallet = () => `<div class="wallet">${unit('coin', profile.gold)}${unit('gem', profile.gems)}</div>`;
const stageNumber = m => `${m.chapter}-${m.stage}`;
const hazardText = { 'Iron Fog': 'All shield gains +20%', 'Scorching Floor': 'All fighters lose 15 HP per round', 'Arcane Surge': 'Free cards gain 20 damage' };
const marks = { Poison: 'skull', Burn: 'burn', Bleed: 'drop', 'Speed Up': 'speed', 'Speed Down': 'speed',
  'Attack Up': 'atk', Weak: 'atk', 'Target Lock': 'eye', Stealth: 'eye', Stun: 'starburst', Evade: 'eye' };

let profile, selected, report, stage, match, battle, plan, playing, settled, view, log, notice, focus, loot;
let deckHero, deckSlot, showLibrary = false;
let planner, cpuPlan, menus;

function persist() {
  if (!meta.save(profile)) toast('Storage unavailable · session only');
}
function toast(text) {
  clearTimeout(notice);
  const toast = $('toast');
  (sheet.open ? sheet : $('game')).append(toast);
  toast.textContent = text;
  notice = setTimeout(() => { toast.textContent = ''; }, 2200);
}

function panel(title, html, back = 'close', label = '', wide = false) {
  stage?.pause(true);
  delete sheet.dataset.camp;
  $('game').append($('toast'));
  $('toast').textContent = '';
  sheet.className = wide ? 'wide' : '';
  sheet.innerHTML = `<header>${back && back !== 'close' ? tool(back, 'left', 'Back') : ''}
    <div>${label ? `<small>${label}</small>` : ''}<h2 id="sheet-title">${title}</h2></div>
    ${back ? tool('close', 'close', 'Close') : ''}</header><div class="content">${html}</div>`;
  if (!sheet.open) sheet.showModal();
}

function close() {
  sheet.close();
  if (match && !settled) stage.pause(false);
  else if (!match) home(selected);
}

function ad(reward, grant) {
  panel('Placeholder ad', `<div class="stack ad"><p>Prototype · ${reward}</p><div class="countdown"></div></div>`, '');
  setTimeout(grant, 2400);
}

function initProfile(data) {
  profile = data;
  menus = camp(profile, { button, unit, wallet, cardLine, panel, toast, persist, badge, ad, decks });
  menus.tick();
  deckHero = null;
  showLibrary = false;
  home();
}

function home(level = profile.frontier) {
  planner?.terminate();
  stage?.hide();
  match = null;
  sheet.close();
  $('duel').hidden = true;
  $('home').hidden = false;
  selected = Math.max(1, Math.min(level, profile.frontier));
  const data = meta.stageInfo(selected), { chapter, title, arena, boss, hazard } = data;
  const intro = !meta.builderOpen(profile);
  const nodes = Array.from({ length: 5 }, (_, i) => {
    const n = levelOf(chapter, i + 1), cleared = n < profile.frontier, locked = n > profile.frontier;
    const label = locked && i !== 4 ? icon('lock', 16) : i === 4 ? icon('crown', 20) : cleared ? icon('check', 18) : i + 1;
    return `<button data-do="level:${n}" class="${cleared ? 'cleared' : ''}" aria-label="Stage ${chapter}-${i + 1}" aria-pressed="${n === selected}" ${locked ? 'disabled' : ''}><b>${label}</b></button>`;
  }).join('');
  $('home').innerHTML = `<header class="topbar">${tool('settings', 'settings', 'Settings')}${wallet()}${tool('rules', 'info', 'How to play')}</header>
    <div class="wordmark"><h1>Vanguard</h1><div><i></i>Duel<i></i></div></div>
    ${banner(intro ? ['tnk', 'swd', 'arc'] : profile.squad)}
    <section class="map">
      <div class="eyebrow">${data.raid ? 'Grand Raid · ' : ''}Chapter ${chapter}<i></i>${profile.skins.arena ? 'Eclipse Courtyard' : arena}</div>
      <h2>${title}</h2>
      ${boss ? `<small class="hazard">${hazard} · ${hazardText[hazard]}</small>` : ''}
      <div class="nodes">${tool(`level:${levelOf(chapter - 1, 5)}`, 'left', 'Previous chapter', chapter === 1)}
        <div class="route">${nodes}</div>${tool(`level:${levelOf(chapter + 1, 1)}`, 'right', 'Next chapter', levelOf(chapter + 1, 1) > profile.frontier)}</div>
      ${button('start', `${icon('fight', 25)}${selected < profile.frontier ? 'Replay' : 'Start'} duel <span>${stageNumber(data)}</span>`, 'primary large')}
      ${intro ? button('skip', 'Skip tutorial', 'link') : `<nav class="hub">
        ${button('decks', icon('deck') + 'Decks')}${button('barracks', icon('squad') + 'Barracks')}
        ${button('market', icon('market') + 'Market')}${button('forge', icon('star') + 'Forge')}
        ${button('bounties', icon('bounty') + 'Bounties')}</nav>`}
    </section>`;
}

function settings() {
  panel('Settings', `<div class="stack">
    ${button('rate', `Battle speed <b>${profile.rate}×</b>`, 'row')}
    ${button('rules', `${icon('info')} How to play`)}
    ${!meta.builderOpen(profile) ? button('skip', 'Skip tutorial') : ''}
    ${match ? button('leave', match.debug ? 'Exit trial' : 'Concede battle', 'danger') : ''}
    <div class="row"><p class="muted">Progress saves on this device.</p>${match ? '' : button('debug', 'Debug', 'link')}</div></div>`);
}

function debug() {
  const { chapter, stage } = meta.stageInfo(selected);
  panel('Debug', `<div class="stack">${wallet()}<h3>Trial battle</h3>
    <p class="muted">Jump to any encounter without changing campaign progress.</p>
    <div class="split"><label>Chapter<input id="chapter" type="number" inputmode="numeric" min="1" value="${chapter}"></label>
    <label>Stage<select id="stage">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === stage ? 'selected' : ''}>${n}${n === 5 ? ' · Boss' : ''}</option>`).join('')}</select></label></div>
    ${button('jump', 'Jump to battle', 'primary')}${button('auto', 'AI vs AI · 4×')}
    <h3>Local save</h3><div class="split">${button('add-gold', '+10,000 gold')}${button('add-gems', '+1,000 gems')}</div>
    ${button('unlock', 'Unlock all cards')}${button('reset', 'Reset save', 'danger')}</div>`, 'settings', 'Tester tools');
}
function debugStart(auto) {
  const chapter = +$('chapter').value, stage = +$('stage').value;
  if (!Number.isSafeInteger(chapter) || chapter <= 0 || !Number.isSafeInteger(levelOf(chapter, stage))) {
    toast('Enter a positive whole chapter');
    return;
  }
  start(levelOf(chapter, stage), true, auto);
}
function rules() {
  panel('Field manual', `<div class="stack prose">
    <h3>Build a queue</h3><p>Tap cards in the order you want each fighter to play them. Tap again to withdraw one. A fighter can play up to four. Tap a portrait to inspect a fighter.</p>
    <h3>Share your energy</h3><p>Keep what you don’t spend. Each new round adds 2 energy (max 10) and 3 cards (max 12). You can pass by pressing Fight with no cards.</p>
    <h3>Shields before speed</h3><p>All shields go up together, then the fastest fighter goes first. Unused shields normally expire. Attacks hit the front enemy unless a card redirects them.</p>
    <h3>Class advantage · +15%</h3><p>Vanguard beats Skirmisher. Skirmisher beats Marksman and Arcane. Marksman and Arcane beat Vanguard. Reverse matchups deal 15% less.</p>
    <h3>Combos & Last Stand</h3><p>Two or more cards on one fighter add Skill damage. A narrow lethal hit can leave 1 HP. Each card or round costs 1 tick, each hit costs 2. At zero the fighter falls.</p>
    <h3>Sudden Death</h3><p>From round 10 everyone loses 20 HP at cleanup, increasing by 20 every round.</p>
    ${button('close', 'Got it', 'primary')}</div>`);
}

function cardLine(c, action, disabled, selected = false) {
  const count = profile.stock[c.id] || 0, stars = profile.stars[c.id] || 1;
  return button(action, `<span class="cost">${c.cost}</span><span class="desc"><b>${c.name}</b>
    <small class="rarity">${c.rarity} · ${poolName(c.pool)}${count ? ` · ★${stars} · ×${count}` : ''}</small>${c.text}</span>
    <span class="values">${unit('atk', Math.round(c.attack * starMult(stars)))}${unit('shield', Math.round(c.shield * starMult(stars)))}</span>`,
  `cardline ${c.rarity} ${selected ? 'chosen' : ''}`, disabled);
}

function decks(hero = deckHero || profile.squad[0], slot = 0) {
  if (!meta.builderOpen(profile)) return;
  deckHero = hero;
  deckSlot = slot;
  const equipped = profile.roster[hero].cards;
  const options = CARDS.filter(c => canEquip(hero, c) && !equipped.includes(c.id) && (profile.stock[c.id] || showLibrary));
  options.sort((a, b) => Number(!!profile.stock[b.id]) - Number(!!profile.stock[a.id]));
  panel('Deck builder', `<div class="stack">
    <div class="tabs">${Object.keys(profile.roster).map(h => button(`deck:${h}`, `${badge(h)}${heroName(h)}`, h === hero ? 'chosen' : '')).join('')}</div>
    <h3>Choose a slot · ${heroName(hero)}</h3>
    <div class="slots">${equipped.map((id, i) => button(`slot:${i}`, `<small>${['Primary', 'Secondary', 'Tactical', 'Utility'][i]}</small>${BY_ID[id].name}`, `${BY_ID[id].rarity} ${slot === i ? 'chosen' : ''}`)).join('')}</div>
    ${cardLine(BY_ID[equipped[slot]], 'none', true, true)}
    <div class="row"><h3>Replace with</h3>${button('library', showLibrary ? 'Owned only' : 'Show unowned', 'link')}</div>
    ${options.map(c => cardLine(c, `equip:${c.id}`, !profile.stock[c.id])).join('') || '<p class="muted">Win a duel or visit the Market to find more compatible cards.</p>'}
    ${button('close', 'Done', 'primary')}</div>`, 'close', '4 distinct cards · 2 copies each', true);
}

function start(level, debug = false, auto = false) {
  sheet.close();
  $('home').hidden = true;
  $('duel').hidden = false;
  match = meta.encounter(profile, level, Math.floor(Math.random() * 4294967296), debug);
  match.auto = auto;
  match.stats = { crit: 0, shield: 0, ko: 0, combo: 0 };
  if (profile.skins.arena === 'eclipse') match.arena = 'Eclipse Courtyard';
  battle = createBattle(match);
  stage ||= new Stage($('scene'));
  stage.rate = auto ? 4 : profile.rate;
  stage.show(match, battle.fighters, profile.skins);
  settled = false;
  log = [];
  if (!debug) report(match.chapter, match.stage);
  planning();
}

function planBoss() {
  planner?.terminate();
  cpuPlan = null;
  if (match.boss && window.Worker) {
    planner = new Worker(new URL('./boss-worker.js', import.meta.url), { type: 'module' });
    cpuPlan = new Promise(resolve => {
      planner.onmessage = e => resolve(e.data);
      planner.onerror = () => resolve(null);
      planner.postMessage(battle);
    });
  }
}

function planning() {
  planBoss();
  plan = [];
  playing = false;
  focus = null;
  stage.units = battle.fighters;
  view = planningView(battle, 0);
  $('call').textContent = '';
  $('match').innerHTML = `<span>${match.debug ? 'Trial · ' : ''}${stageNumber(match)} · ${match.raid ? 'Grand Raid · ' : ''}${match.title}</span>
    ${match.hazard ? `<small>${match.hazard} · ${hazardText[match.hazard]}</small>` : ''}
    ${battle.round >= 9 ? `<small class="hazard">Sudden Death · ${battle.round === 9 ? 'next round' : `−${suddenDeath(battle.round)} HP`}</small>` : ''}`;
  renderPlan();
  hand.scrollLeft = 0;
  if (match.auto) {
    plan = choosePlan(battle, 0, 4);
    fight();
  }
}

function order(units) {
  const sorted = turnOrder({ fighters: units });
  $('order').innerHTML = `${match.auto ? tool('home', 'close', 'Exit trial') : tool('settings', 'settings', 'Settings', playing)}
    <div class="initiative">${sorted.map(f => `<button data-do="unit:${f.id}" aria-label="${f.name}, speed ${Math.round(effectiveSpeed(f))}" ${playing ? 'disabled' : ''}>
      ${badge(f.hero, f.side)}<b>${Math.round(effectiveSpeed(f))}</b></button>`).join('')}</div>
    ${button('rate', `${stage.rate}×`, 'tool pace', match.auto)}`;
}

function vitals(units) {
  const lanes = units.slice().sort((a, b) => a.side - b.side || (a.side ? a.slot - b.slot : b.slot - a.slot));
  $('vitals').innerHTML = lanes.map(f => {
    const stacks = [...new Set(f.status.map(s => s.kind))];
    const states = f.ticks ? `<b class="stand">${icon('burn', 14)}${f.ticks}</b>` : stacks.slice(0, 3).map(kind =>
      `<i class="${f.status.find(s => s.kind === kind).bad ? 'bad' : ''}">${icon(marks[kind] || 'starburst', 13)}</i>`).join('');
    const queued = playing ? 0 : plan.filter(key => view.hand.find(c => c.key === key).owner === f.id).length;
    const title = f.part === 'core' ? 'Core' : f.part === 'turret' ? 'Turret' : f.name;
    const short = title.endsWith(' Ascendant') ? heroName(f.hero) : title.split(' ').at(-1);
    return `<button data-do="unit:${f.id}" data-owner="${f.id}" aria-label="${f.name}, ${f.hp} HP, ${f.shield} shield" class="vital ${f.side ? 'enemy' : ''} ${f.hp ? '' : 'fallen'}" ${playing ? 'disabled' : ''}>
      <b class="long-name">${title}</b><b class="short-name ${short.length > 10 ? 'condensed' : ''}">${short}</b>
      <span class="hp"><i style="width:${f.hp / f.maxHp * 100}%"></i></span>
      <span class="numbers">${f.hp}${unit('shield', f.shield)}</span><span class="conditions">${states}${queued ? `<strong>${queued > 1 ? `×${queued}` : '✓'}</strong>` : ''}</span></button>`;
  }).join('');
}

function inspect(id) {
  const f = battle.fighters[id];
  panel(f.name, `<div class="stack"><div class="bio">${portrait(f.hero, !!f.side)}<div><h3>${heroName(f.hero)} · Lv ${f.level}</h3>
    <p>${f.role} · ${f.range}</p><p>${unit('heart', f.hp)} / ${f.maxHp} &nbsp; ${unit('shield', f.shield)}</p></div></div>
    <div class="row">Speed ${Math.round(effectiveSpeed(f))}<b>Skill ${Math.round(effectiveSkill(f))}</b>Morale ${f.morale}</div>
    ${f.ticks ? `<h3>Last Stand · ${f.ticks} ticks</h3>` : ''}
    ${f.status.map(s => `<div class="row"><b class="${s.bad ? 'bad' : ''}">${s.kind} ${s.value > 1 && s.kind !== 'Showdown' ? s.value : ''}</b>${s.next ? 'Next round' : s.turns === Infinity ? 'Ongoing' : `${s.turns} round(s)`}</div>`).join('') || '<p class="muted">No active effects</p>'}
    <h3>Equipped</h3>${match.squads[f.side][f.home].cards.map(key => `<p><b>${BY_ID[key].name}</b> · ${BY_ID[key].text}</p>`).join('')}</div>`, 'close', `${f.side ? 'Enemy' : 'Ally'} · ${lanes[f.slot]} lane`);
}

function journal() {
  panel('Battle log', `<div class="stack"><p>${battle.teams[0].pile.length} to draw · ${battle.teams[0].discard.length} discarded</p>
    ${log.slice().reverse().map(line => `<p class="entry">${line}</p>`).join('') || '<p class="muted">Press Fight to resolve both queues.</p>'}</div>`, 'close', `Seed ${match.seed}`);
}

function lesson() {
  const guide = match.guide && battle.round === 1 ? match.level : 0;
  $('duel').dataset.lesson = guide;
  if (!guide || playing) { $('lesson').innerHTML = ''; return true; }
  const queued = view.hand.filter(c => plan.includes(c.key));
  const ready = guide === 1 ? ['card_swd_pommel_bash', 'card_arc_quick_nock'].every(id => queued.some(c => c.id === id))
    : guide === 2 ? queued.some(c => c.id === 'card_tnk_bulwark_slam')
    : queued.some(a => queued.some(b => b !== a && b.owner === a.owner));
  const prompt = [null, 'Tap or drag <b>Pommel Bash</b> (1 energy) and <b>Quick Nock</b> (0).',
    'Assassin acts first at 61 Speed. Queue <b>Bulwark Slam</b> to shield Tank before the hit.',
    'Queue <b>2 cards on one fighter</b> for a Skill combo. <em>↑</em> means +15% class advantage.'][guide];
  $('lesson').innerHTML = `<div><small>Training ${guide} / 3</small><div>${ready ? 'Ready! Press <b>Fight</b>. Shields go up before attacks.' : prompt}</div></div>${button('skip', 'Skip', 'link')}`;
  return ready;
}

function battery() {
  const q = quote(battle, 0, plan), picked = focus && view.hand.find(c => c.key === focus.key);
  const desc = picked ? `<b>${picked.card.name}</b> · ${picked.card.text}` : playing ? 'Resolving both squads’ cards…'
    : plan.length ? `${plan.length} queued · Tap a card again to remove it.` : 'Tap cards to queue. Play two on one fighter for a combo.';
  $('battery').innerHTML = `<div class="orb" aria-label="${q.energy} energy left"><b>${q.energy}</b><small>/${battle.teams[0].energy}</small></div>
    <div class="tips"><small>Round ${battle.round} · ${playing ? 'In combat' : 'Plan your turn'}</small><div>${desc}</div></div>
    ${tool('log', 'deck', 'Battle log and piles', playing)}`;
}

function renderPlan() {
  const ready = lesson();
  const scroll = hand.scrollLeft;
  order(battle.fighters);
  const parts = view.enemies.filter(f => f.part);
  $('raid').innerHTML = !playing && parts.length === 2 ? `<small>Focus</small>${parts.map(f =>
    button(`aim:${f.part}`, f.part === 'core' ? 'Core' : 'Turret', f.part === battle.focus ? 'chosen' : '')).join('')}` : '';
  vitals(battle.fighters);
  battery();
  const guide = match.guide && battle.round === 1;
  hand.innerHTML = view.hand.map((c, i) => {
    const { card, user } = c, index = plan.indexOf(c.key), picked = index >= 0;
    const ok = picked || quote(battle, 0, plan.concat(c.key)).valid;
    const favored = c.attack > 0 && c.targets.length && advantage(user.role, c.targets[0].role) > 1;
    const hint = guide && !ready && !picked && i < (match.level === 2 ? 1 : 2);
    return `<button class="card ${user.hero} ${card.rarity} ${ok ? '' : 'dim'} ${hint ? 'hint' : ''}" data-do="card:${c.key}" data-owner="${user.id}" aria-label="${card.name}, ${c.cost} energy, ${user.name}" aria-pressed="${picked}" ${playing || c.disabled ? 'disabled' : ''}>
      <div class="art">${portrait(user.hero)}<span class="cost">${c.cost}</span>${favored ? `<em>${icon('up', 16)}</em>` : ''}
      ${picked ? `<strong>${index + 1}</strong>` : ''}</div>
      <small>${user.name}</small><b>${card.name}</b>
      <span class="numbers">${unit('atk', c.attack)}${unit('shield', c.shield)}</span></button>`;
  }).join('');
  hand.scrollLeft = scroll;
  $('command').innerHTML = `${button('undo', `${icon('undo')} Undo`, 'undo', !plan.length || playing)}
    ${button('fight', playing ? 'Resolving…' : `${icon('fight', 22)} Fight ${plan.length ? `<span>${plan.length}</span>` : ''}`, `primary ${guide && ready ? 'glow' : ''}`, !ready || playing)}
    <div class="hand-count">${icon('deck')} ${view.hand.length}/12</div>`;
  arrows();
}

function arrows() {
  const pages = document.querySelectorAll('#tray .page');
  pages[0].hidden = hand.scrollLeft <= 2;
  pages[1].hidden = hand.scrollLeft + hand.clientWidth >= hand.scrollWidth - 2;
}
function toggle(key) {
  if (playing) return;
  focus = view.hand.find(c => c.key === key);
  const proposed = plan.includes(key) ? plan.filter(k => k !== key) : [...plan, key];
  const q = quote(battle, 0, proposed);
  if (q.valid) plan = proposed;
  else toast(q.reason);
  renderPlan();
}

async function fight() {
  if (playing || settled || !lesson()) return;
  playing = true;
  focus = null;
  renderPlan();
  const active = match;
  const cpu = await cpuPlan ?? choosePlan(battle, 1, match.stage);
  if (match !== active) return;
  const { battle: next, events } = resolveRound(battle, [plan, cpu]);
  const round = battle.round;
  log.push(`<b>Round ${round}</b>`);
  for (const ally of view.allies) {
    if (view.hand.filter(c => c.owner === ally.id && plan.includes(c.key)).length >= 2) match.stats.combo++;
  }
  for (const e of events) {
    const actor = e.units[e.attackerId], target = e.units[e.targetId];
    if (!actor.side && e.isCrit) match.stats.crit++;
    if (!actor.side && e.type === 'shield') match.stats.shield += e.amount;
    if (target.side && e.isKilled) match.stats.ko++;
    const text = e.type === 'shield' ? `+${e.amount} shield` : e.healed ? `+${e.healed} HP` : e.type === 'miss' ? 'Miss'
      : `${e.isCrit ? 'Critical! ' : ''}${e.damage ? `${e.damage} → ${target.name}` : ''}${e.enteredLastStand ? ' · Last Stand' : e.isKilled ? ' · KO' : ''}`;
    log.push(`<b class="${actor.side ? 'bad' : ''}">${actor.name}</b> · ${actionLabel(e)} ${text}`);
  }
  await stage.play(events, c => {
    vitals(c.units);
    $('call').textContent = c.enteredLastStand ? 'Last Stand' : `${c.isCrit ? 'Critical · ' : ''}${actionLabel(c)}`;
  });
  if (match !== active) return;
  battle = next;
  if (battle.winner === 1 && !match.debug && secondChance(battle)) {
    panel('Tactical second chance', `<div class="stack"><p>Once per boss fight, revive your squad at 30% HP for the next round.</p>
      ${button('revive', 'Revive · mock ad', 'primary')}${button('concede', 'Accept defeat')}</div>`, '');
  } else if (battle.winner !== null) finish(battle.winner === 0);
  else planning();
}

function finish(won) {
  if (settled) return;
  settled = true;
  planner?.terminate();
  playing = false;
  if (!match.debug) {
    report(match.chapter, match.stage, won ? 'won' : 'game over');
    loot = meta.reward(profile, match, won);
    persist();
  } else loot = null;
  result(won);
}
function result(won) {
  const caption = `${match.debug ? 'Trial · ' : ''}${stageNumber(match)} · ${match.title} · ${battle.round} rounds`;
  panel(won ? 'Victory' : 'Defeat', `<div class="stack result">
    <div class="trophy ${won ? '' : 'bad'}">${icon(won ? 'crown' : 'shield', 56)}</div>
    ${loot ? `<div class="payout">${unit('coin', loot.gold * (loot.doubled ? 2 : 1))} ${loot.gems ? unit('gem', loot.gems) : ''}<b>+${loot.xp} XP each</b></div>
      ${loot.trained.length ? `<small>Level up · ${loot.trained.join(', ')}</small>` : ''}
      ${loot.crate ? '<h3>First clear · Boss crate</h3>' : ''}
      ${loot.welcome ? '<h3>+500 gold · Deck builder & Market open</h3><p>Try Vanguard Rush in your Tank’s front slot.</p>' : ''}
      ${loot.cards.map(id => `<div class="drop ${BY_ID[id].rarity}">${icon('deck')}<b>${BY_ID[id].name}</b><small>${BY_ID[id].rarity}</small></div>`).join('')}` : '<p>Trial complete</p>'}
    ${!match.debug ? button('next-stage', won ? `Next duel · ${stageNumber(meta.stageInfo(match.level + 1))}` : 'Retry duel', 'primary') : ''}
    ${loot?.welcome ? button('edit-reward', 'Edit deck') : ''}
    ${loot?.won && !loot.doubled && profile.daily.doubled < 5 ? button('double', `${icon('play')} 2× gold · mock ad (${5 - profile.daily.doubled} left)`) : ''}
    <div class="split">${button('log', 'Battle log')}${button('home', 'Campaign')}</div></div>`, '', caption);
}

function act(action) {
  const [key, value, more] = action.split(':');
  switch (key) {
    case 'settings': settings(); break;
    case 'debug': debug(); break;
    case 'jump': case 'auto': debugStart(key === 'auto'); break;
    case 'add-gold': profile.gold += 10000; persist(); debug(); break;
    case 'add-gems': profile.gems += 1000; persist(); debug(); break;
    case 'unlock':
      for (const c of CARDS) meta.grant(profile, c.id, 5);
      persist(); toast('120 cards unlocked · 5 copies each'); break;
    case 'reset': panel('Reset local save?', `<div class="stack"><p>Erase your Vanguard Duel collection and campaign on this device?</p>
      ${button('wipe', 'Reset save', 'danger')}${button('debug', 'Cancel')}</div>`, 'debug'); break;
    case 'wipe': initProfile(meta.newProfile()); persist(); break;
    case 'rules': rules(); break;
    case 'close': if (match && settled) result(battle.winner === 0); else close(); break;
    case 'level': home(+value); break;
    case 'home': home(); break;
    case 'rate':
      profile.rate = profile.rate === 1 ? 2 : 1;
      if (stage) stage.rate = profile.rate;
      persist();
      if (match) order(stage.units);
      if (sheet.open) settings();
      break;
    case 'skip':
      profile.guide = false;
      persist();
      if (match) { match.guide = false; renderPlan(); }
      close();
      break;
    case 'start': start(selected); break;
    case 'card': toggle(+value); break;
    case 'aim':
      battle = focusPart(battle, value);
      view = planningView(battle, 0);
      planBoss(); renderPlan(); break;
    case 'undo': if (plan.length) toggle(plan.at(-1)); break;
    case 'prev': case 'next': hand.scrollBy({ left: (key === 'prev' ? -1 : 1) * hand.clientWidth * .7, behavior: 'smooth' }); break;
    case 'unit': inspect(+value); break;
    case 'log': journal(); break;
    case 'fight': fight(); break;
    case 'leave':
      if (match.debug) home();
      else panel('Concede duel?', `<div class="stack"><p>This counts as a loss.</p>${button('concede', 'Concede', 'danger')}${button('close', 'Keep fighting')}</div>`);
      break;
    case 'concede': battle.winner = 1; finish(false); break;
    case 'double': ad('Double battle gold', () => { meta.doubleGold(profile, loot); persist(); result(true); }); break;
    case 'revive': ad('Tactical second chance', () => {
      battle = secondChance(battle);
      sheet.close();
      stage.pause(false);
      planning();
    }); break;
    case 'next-stage': start(match.level + (battle.winner === 0 ? 1 : 0)); break;
    case 'edit-reward': home(); decks('tnk', 2); break;
    case 'decks': decks(); break;
    case 'deck': decks(value); break;
    case 'slot': decks(deckHero, +value); break;
    case 'library': showLibrary = !showLibrary; decks(deckHero, deckSlot); break;
    case 'equip':
      if (meta.equip(profile, deckHero, deckSlot, value)) { persist(); decks(deckHero, deckSlot); toast('Deck saved'); }
      break;
    default: menus.act(key, value, more);
  }
}

export function mount(progress) {
  report = progress;
  initProfile(meta.load());
  setInterval(() => { if (!document.hidden && sheet.open) menus.tick(); }, 1000);
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('paused', document.hidden);
    if (!document.hidden) menus.tick();
  });
  let drag = null, swallow = false;
  document.addEventListener('click', e => {
    if (swallow) { swallow = false; return; }
    const target = e.target.closest('[data-do]');
    if (target && !target.disabled) act(target.dataset.do);
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); if (sheet.querySelector('[data-do="close"]')) act('close'); });
  hand.addEventListener('scroll', arrows, { passive: true });
  new ResizeObserver(arrows).observe(hand);
  for (const b of document.querySelectorAll('.page')) b.innerHTML = icon(b.classList.contains('prev') ? 'left' : 'right', 23);
  // Horizontal movement belongs to native scrolling; vertical drags queue the
  // card on its owner, with a tap/keyboard path for every action.
  document.addEventListener('pointerdown', () => { swallow = false; }, true);
  hand.addEventListener('pointerdown', e => {
    const card = e.target.closest('.card');
    if (!card || card.disabled || playing) return;
    card.setPointerCapture(e.pointerId);
    drag = { card, y: e.clientY };
  });
  hand.addEventListener('pointermove', e => {
    if (!drag || drag.y - e.clientY < 20) return;
    drag.card.classList.add('dragging');
    document.querySelector(`.vital[data-owner="${drag.card.dataset.owner}"]`)?.classList.add('chosen');
  });
  const release = e => {
    if (!drag) return;
    const moved = drag.y - e.clientY > 44;
    drag.card.classList.remove('dragging');
    document.querySelector('.vital.chosen')?.classList.remove('chosen');
    if (moved && e.type === 'pointerup') { swallow = true; act(drag.card.dataset.do); }
    drag = null;
  };
  hand.addEventListener('pointerup', release);
  hand.addEventListener('pointercancel', release);
}
