import { ALLY_RULES, BY_ID, CARDS, HEROES, poolName, targetLabels } from './cards.js';
import { EnergyManager, MATCHUP, chapterOf, createBattle, effectiveSkill, effectiveSpeed, focusPart, levelOf, matchup, planningView, quote, resolveRound, secondChance, starMult, suddenDeath, turnOrder } from './engine.js';
import { cardBack, cardVisual, goldVisual } from './cardview.js';
import { explain } from './actions.js';
import { DEAL, bezier } from './animator.js';
import { choosePlan } from './ai.js';
import { Stage, actionLabel } from './render3d.js';
import { STAR_POP, banner, icon, portrait, starRow } from './art.js';
import { camp } from './camp.js';
import { atlas, panTo } from './map.js';
import { loadout, prize, tag } from './collection.js';
import { HOLD, holdStep, inspectorBox, inspectorHtml } from './inspect.js';
import { healLabel, heroStatus, remainingHpTime, squadHealLabel } from './roster.js';
import { SoundtrackManager, MENU, TAVERN, COMBAT, BOSS } from './sound.js';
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
  'Attack Up': 'atk', Weak: 'atk', 'Target Lock': 'eye', Stealth: 'eye', Stun: 'starburst', Evade: 'eye', Blind: 'eye', Regeneration: 'plus',
  Taunt: 'shield', 'Absolute Taunt': 'shield', Intercept: 'squad', Doom: 'hourglass', Exposed: 'hourglass' };

let profile, selected, report, stage, match, battle, plan, playing, settled, view, log, notice, focus, loot;
let planner, cpuPlan, menus, equipment, screen, prepared, cheered;
const audio = new SoundtrackManager(persist);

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
  delete sheet.dataset.roster;
  $('game').append($('toast'));
  $('toast').textContent = '';
  sheet.className = wide ? 'wide' : '';
  sheet.innerHTML = `${audio.controls()}<header>${back && back !== 'close' ? tool(back, 'left', 'Back') : ''}
    <div>${label ? `<small>${label}</small>` : ''}<h2 id="sheet-title">${title}</h2></div>
    ${back ? tool('close', 'close', 'Close') : ''}</header><div class="content">${html}</div>`;
  if (!sheet.open) sheet.showModal();
  audio.paint();
}

function close() {
  sheet.close();
  if (match && !settled) stage.pause(false);
  else if (!match) screen === 'menu' ? lobby() : home(selected, 0, true);
}

// v7 mock rewarded ad: "Sponsor Preview — Ns" with a countdown. Skip leaves
// with no reward at any time; Claim unlocks when the countdown ends. cancel
// restores the screen the ad was opened from.
let sponsor = null;
// v9 tap-to-select: the hand key of the card armed by a first tap, and the
// input behind the latest click (touch and pen arm; mouse and keys queue).
let armed = null, clickKind = 'mouse', lastPointer = 'mouse';
function ad(reward, grant, seconds = 2.4, cancel = () => close()) {
  if (audio.ducked) return;
  audio.duck(true);
  const total = Math.ceil(seconds);
  panel(`Sponsor Preview — ${total}s`, `<div class="ad-screen"><div class="sponsor">${icon('crest',72)}<h2>Forging Legends</h2><small>Sponsored preview</small></div>
    <p>${reward}</p><progress id="ad-meter" max="${seconds}" value="0"></progress>
    <strong id="ad-tick" role="status">Reward in ${total}s…</strong>
    <div class="split">${button('ad-skip', 'Skip · no reward')}${button('ad-claim', `${icon('check', 16)} Claim reward`, 'primary', true)}</div></div>`, '', 'Prototype · Simulated ad');
  const start = performance.now();
  sponsor = { grant, cancel, ready: false };
  sponsor.timer = setInterval(() => {
    const elapsed = (performance.now() - start) / 1000, meter = $('ad-meter');
    if (!meter) return endAd(false);
    meter.value = elapsed;
    $('ad-tick').textContent = elapsed >= seconds ? 'Reward ready · tap Claim' : `Reward in ${Math.max(1, Math.ceil(seconds - elapsed))}s…`;
    if (elapsed >= seconds && !sponsor.ready) {
      sponsor.ready = true;
      sheet.querySelector('[data-do="ad-claim"]').disabled = false;
    }
  }, 60);
}
function endAd(claim) {
  const s = sponsor;
  if (!s || (claim && !s.ready)) return;
  sponsor = null;
  clearInterval(s.timer);
  audio.duck(false);
  if (claim) s.grant(); else s.cancel();
}

function syncHeal(b, cost, label) {
  const off = profile.gold < cost, state = `${cost}:${off}`;
  if (b.dataset.state === state) return;
  b.dataset.state = state;
  b.dataset.cost = cost;
  b.disabled = off;
  b.innerHTML = label(cost, profile.gold, unit);
}
function liveHealth(now) {
  for (const el of document.querySelectorAll('[data-hp]')) {
    const f = profile.roster[el.dataset.hp], text = f && `${f.currentHp}/${f.maxHp}`;
    if (f && el.textContent !== text) el.textContent = text;
  }
  for (const el of document.querySelectorAll('time[data-full]')) {
    const f = profile.roster[el.dataset.full];
    if (f) el.textContent = remainingHpTime(meta.fullAt(profile, f, now), now);
  }
  for (const b of document.querySelectorAll('[data-heal]')) syncHeal(b, meta.healCost(profile.roster[b.dataset.heal]), healLabel);
  for (const b of document.querySelectorAll('[data-heal-all]')) syncHeal(b, meta.squadHealCost(profile), squadHealLabel);
}

function initProfile(data) {
  profile = data;
  audio.bind(profile.audioSettings);
  if (!$('game').querySelector(':scope > .audio-bar')) $('game').insertAdjacentHTML('afterbegin', audio.controls());
  audio.paint();
  equipment = loadout(profile, { button, panel, badge, persist, toast });
  menus = camp(profile, { button, unit, wallet, cardLine, panel, toast, persist, badge, ad, decks: equipment.show, sound: key => audio.play(key) });
  menus.tick();
  lobby();
  persist();
  if (profile.pendingDraft) {
    loot = profile.pendingDraft;
    const splash = $('sb-splash');
    if (!splash) return showDraft();
    // A modal occupies the browser's top layer, even above the studio splash.
    const ready = new MutationObserver(() => {
      if (!splash.isConnected) { ready.disconnect(); showDraft(); }
    });
    ready.observe(splash.parentNode, { childList: true });
  }
}

function lineup() {
  const party = [...profile.squad];
  for (const id of Object.keys(profile.roster)) if (party.length < 3 && !party.includes(id)) party.push(id);
  return party;
}
function showHome(view) {
  screen = view;
  planner?.terminate(); stage?.hide(); match = null;
  sheet.close(); $('duel').hidden = true; $('home').hidden = false;
  audio.scene(MENU);
}
function lobby() {
  showHome('menu');
  selected = profile.frontier;
  const { chapter, stage: n } = chapterOf(selected);
  const heroes = [...profile.squad, ...Object.keys(profile.roster).filter(id => !profile.squad.includes(id))];
  $('home').className = 'lobby';
  $('home').innerHTML = `<div class="lobby-head">${tool('settings','settings','Settings')}${wallet()}${tool('rules','info','How to play')}</div>
    <section class="lobby-art"><div class="wordmark"><h1>Vanguard</h1><div>Duel</div></div>${banner(lineup())}</section>
    <div class="lobby-foot">
      <div class="line-label"><small>Hero roster · ${profile.squad.length}/3 active</small>${button('barracks','Manage','link')}</div>
      <div class="hero-strip">${heroes.map(id=>button(`fighter:${id}`, `${badge(id)}<b>${heroName(id)}</b>${heroStatus(profile,id)}`,
        `${profile.squad.includes(id)?'on-team':''} ${profile.roster[id].status!=='READY'?'injured':''}`)).join('')}</div>
      <div class="campaign-launch"><small>Chapter ${chapter} · ${meta.region(chapter)} · ${n}/10</small>
        ${button('campaign',`${icon('flag',22)} Campaign ${icon('right',18)}`,'primary large')}</div>
      <div class="lobby-links">${button('barracks',icon('squad')+'Heroes')}${button('decks',icon('deck')+'Deck Editor')}${button('recruit',icon('market')+'Marketplace')}</div>
      <div class="side-links">${button('forge', icon('star',16)+'Forge')}${button('bounties',icon('bounty',16)+'Bounties')}${button('patrol',icon('patrol',16)+'Patrol')}</div>
    </div>`;
}

function home(level = profile.frontier, previous = 0, keep = false) {
  const oldScroll = $('world')?.scrollTop;
  showHome('map');
  selected = Math.max(1, Math.min(level, profile.frontier));
  const { chapter, stage: n } = chapterOf(selected), path = meta.routeOf(profile, chapter);
  const data = meta.stageInfo(selected, profile.difficulty, path);
  const fork = n === 4 && selected === profile.frontier, branch = meta.ROUTES[data.path];
  const upcoming = chapterOf(profile.frontier);
  const previousChapter = previous && chapterOf(previous).chapter;
  const gate = previous && previousChapter !== chapter;
  const region = meta.region(chapter), chapterName = `Chapter ${chapter}`;
  const tips = profile.guide && profile.frontier <= 3;
  const team = profile.squad;
  const odds = meta.draftOdds(data);
  const replay = selected < profile.frontier && meta.canReplay(profile, selected) ? meta.replayInfo(profile, selected) : null;
  const pct = n => +(n * 100).toFixed(1) + '%';
  const crowd = data.enemies.map(e => badge(e.hero, true)).join('');
  const itinerary = Object.entries(meta.ROUTES).map(([id, route]) => `<div class="trail-pick ${id}">
    <span>${icon(id === 'ambush' ? 'speed' : 'shield', 17)}${route.title}</span><b>${route.bonus}</b></div>`).join('');
  const briefing = fork ? `<div class="fork-board"><h2>Choose your path</h2><p>Tap 4A or 4B on the map · Stages 4–8</p>
      <div class="split">${itinerary}</div>${button('paths', 'Compare routes', 'link')}</div>` :
    `<div class="briefing"><div class="brief-head"><div><small>${data.raid ? 'Grand Raid' : data.boss ? 'Chapter boss' : data.elite ? 'Elite Gatekeeper' : `Stage ${stageNumber(data)}`} ${branch ? ' · ' + branch.title : ''}</small><h2>${data.title}</h2></div>
      ${button('scout-enemy', `${crowd}${icon('info', 16)}`, 'enemy-team')}</div>
      <p class="location">${profile.skins.arena ? 'Eclipse Courtyard' : data.arena}</p>
      ${data.hazard ? `<p class="hazard">${icon('burn', 15)} ${data.hazard} · ${hazardText[data.hazard]}</p>` : ''}
      ${branch ? `<div class="branch-bonus">${branch.bonus}</div>` : ''}
      <div class="preview-team"><small>Your squad</small><div>${team.map(h => `${badge(h)}<b>${heroName(h)}</b>`).join('')}</div></div>
      ${replay ? `<div class="replay-brief">${starRow(replay.best, 16)}<span>Replay · ${unit('coin', replay.gold[2])} at ★★★ · no card draft${replay.bonus ? ` · +${amount(replay.bonus)} bonus for a new star record` : ''}</span></div>`
        : `<div class="draft-preview"><small>Victory draft</small><span>${odds.map((r,i) => r >= .001 ? `${['Common','Unique','Rare','Majestic'][i]} ${pct(r)}` : '').filter(Boolean).join(' · ')}</span></div>`}
      <div class="map-prompt">${icon('flag', 17)}${selected < profile.frontier ? 'Cleared · tap any cleared stage to replay for gold' : `Tap the glowing stage ${n} to choose your squad`}</div></div>`;
  const stars = meta.chapterStars(profile, chapter), total = meta.campaignStars(profile);
  $('home').className = 'adventure';
  $('home').innerHTML = `<header class="adventure-bar">
      <div class="difficulties">${Object.keys(meta.DifficultyMode).map(d=>button(`mode:${d}`, d, `${d} ${d === profile.difficulty ? 'chosen':''}`)).join('')}</div>
      <div class="star-total" role="status" aria-label="Chapter ${chapter} stars: ${stars.earned} of ${stars.max}. All chapters: ${total.earned} of ${total.max}"
        title="All chapters: ${total.earned} / ${total.max}">${icon('star', 17)}<b>${stars.earned}</b><span>/ ${stars.max}</span></div>
      ${tool('difficulty','info','Difficulty details')}${wallet()}${tool('lobby', 'left', 'Back to Main Menu')}</header>
    <section class="map-window" aria-label="${region}">${atlas(profile, chapter, selected)}
      <div class="chapter-ribbon">${tool(`chapter:${levelOf(chapter - 1, 10)}`, 'left', 'Previous chapter', chapter === 1)}
        <div><small>${chapterName}</small><h2>${region}</h2></div>
        ${tool(`chapter:${Math.min(profile.frontier,levelOf(chapter + 1, 10))}`, 'right', 'Next chapter', chapter >= upcoming.chapter)}</div>
      ${tips ? button('skip', 'Skip tutorial', 'map-skip') : ''}
      ${selected !== profile.frontier ? button('home', `${icon('flag', 16)} Current stage`, 'map-return') : ''}
      ${gate ? `<div class="portal"><small>${chapterName}</small><h2>${region}</h2></div>` : ''}
    </section>
    <aside class="camp-panel"><div class="company-hero">${banner(lineup())}</div>${briefing}
      <nav class="hub">${button('lobby', icon('left')+'Main Menu')}${button('barracks', icon('squad')+'Heroes')}${button('decks', icon('deck')+'Decks')}
        ${button('recruit', icon('market') + 'Market')}${button('settings', icon('settings') + 'Settings')}</nav>
    </aside>`;
  if (keep && oldScroll != null) $('world').scrollTop = oldScroll;
  else panTo(n, path, previous && !gate && selected === profile.frontier ? chapterOf(previous).stage : 0);
}

// The frontier node opens a first-clear prep; any cleared node opens the same
// stage modal as a replay (half gold × stars, no draft).
function stagePanel(level, path) {
  if (screen !== 'map' || profile.pendingDraft) return;
  const {chapter,stage:n} = chapterOf(level);
  const replay = level !== profile.frontier;
  if (replay && !meta.canReplay(profile, level, path || null)) return;
  if (!replay && n === 4 && meta.selectRoute(profile,path)) { persist(); home(level,0,true); }
  const route = meta.routeOf(profile, chapter);
  if (meta.forkStage(n) && !route) return;
  const info = meta.stageInfo(level, profile.difficulty, route);
  prepared = level;
  menus.roster.squad(replay ? { ...info, replay: meta.replayInfo(profile, level) } : info);
}
function routes() {
  panel('Choose your path', `<div class="stack"><p>Tap 4A or 4B on the map. Modifiers last for stages 4–8. The route locks after your stage 4 victory.</p>
    ${Object.values(meta.ROUTES).map(r => `<div class="box"><h3>${r.title}</h3><span>${r.risk}</span><b>${r.bonus}</b></div>`).join('')}${button('close','Back to map','primary')}</div>`, 'close', 'Route fork');
}
function difficulty() {
  panel('Difficulty', `<div class="stack">${Object.entries(meta.DifficultyMode).map(([name, d]) =>
    button(`mode:${name}`, `<h3>${name}${name === profile.difficulty ? icon('check') : ''}</h3><b>${d.scale}× enemy stats · ${d.gold}× gold</b><span>${d.detail}</span>`,
      `mode-card ${name} ${name === profile.difficulty ? 'chosen' : ''}`)).join('')}<p class="muted">Change before any duel. Routes and difficulty share campaign progress.</p></div>`, 'close', 'Campaign');
}
function scout() {
  const data = meta.stageInfo(selected, profile.difficulty, meta.routeOf(profile, chapterOf(selected).chapter));
  const rivals = createBattle({ ...data, seed: 0, squads: [[], data.enemies] }).fighters;
  panel(data.title, `<div class="stack">${data.path ? `<h3>${meta.ROUTES[data.path].risk}</h3>` : ''}
    ${rivals.map(f => `<div class="row">${badge(f.hero, true)}<b>${f.name}</b><span>${unit('heart', f.hp)} · ${f.speed} SPD</span></div>`).join('')}
    <p>${meta.DifficultyMode[data.difficulty].detail}</p><p>${data.hazard ? `${data.hazard} · ${hazardText[data.hazard]}` : 'No arena hazard'}</p>
    ${button('close', 'Back to map', 'primary')}</div>`, 'close', `${stageNumber(data)} · ${data.difficulty}`);
}

function settings() {
  panel('Settings', `<div class="stack">
    ${button('rate', `Battle speed <b>${profile.rate}×</b>`, 'row')}
    ${button('rules', `${icon('info')} How to play`)}
    ${profile.guide ? button('skip', 'Skip tutorial') : ''}
    ${match ? button('leave', match.debug ? 'Exit trial' : 'Concede battle', 'danger') : ''}
    <div class="row"><p class="muted">Progress saves on this device.</p>${match ? '' : button('debug', 'Debug', 'link')}</div></div>`);
}

function debug() {
  const { chapter, stage } = meta.stageInfo(selected);
  panel('Debug', `<div class="stack">${wallet()}<h3>Trial battle</h3>
    <p class="muted">${profile.difficulty} · Jump to any encounter without changing campaign progress.</p>
    <div class="split"><label>Chapter<input id="chapter" type="number" inputmode="numeric" min="1" value="${chapter}"></label>
    <label>Stage<select id="stage">${Array.from({length:10},(_,i)=>i+1).map(n => `<option value="${n}" ${n === stage ? 'selected' : ''}>${n}${n === 10 ? ' · Boss' : ''}</option>`).join('')}</select></label></div>
    ${button('jump', 'Jump to battle', 'primary')}${button('auto', 'AI vs AI · 4×')}
    <h3>Local save</h3><div class="split">${button('add-gold', '+10,000 gold')}${button('add-gems', '+1,000 gems')}</div>
    ${button('unlock', 'Unlock all cards')}${button('reset', 'Reset save', 'danger')}</div>`, 'settings', 'Tester tools');
}
function debugStart(auto) {
  if (!meta.canFight(profile)) return toast('Assign three ready heroes first');
  const chapter = +$('chapter').value, stage = +$('stage').value;
  if (!Number.isSafeInteger(chapter) || chapter <= 0 || !Number.isSafeInteger(levelOf(chapter, stage))) {
    toast('Enter a positive whole chapter');
    return;
  }
  start(levelOf(chapter, stage), true, auto);
}
function rules() {
  panel('Field manual', `<div class="stack prose">
    <h3>Build a queue</h3><p>Tap a card, then the hero who holds it (or tap the card twice), or drag it onto that hero, in the order you want them played. Hold a card to read it in full. Over the hero, arrows show every target: green for a strong matchup, red for weak, gold for neutral, with the HP it would leave or LETHAL!. The forecast ignores enemy cards and crits. Tap a queued card to withdraw it. A fighter can play up to four. Tap a portrait to inspect a fighter.</p>
    <h3>Share your energy</h3><p>Start with 3. Keep what you don’t spend. Each new round adds 2 energy (max 10) and 3 cards (max 12). With an empty queue, press Hold to bank the round.</p>
    <h3>Target tags</h3><p>Middle prefers the rear if the middle is empty. Lowest HP checks the actual number for enemies and the percentage for allies. Taunt, Stealth and Target Lock can redirect a single hit.</p>
    <h3>Campaign</h3><p>Tap a blue stage, check your squad, then Fight Stage. Pick a path after stage 3. Defeat the boss at stage 10 to open the next chapter.</p>
    <h3>Stars & replays</h3><p>Win with no heroes knocked out for ★★★ (+50% gold), one for ★★ (+20%), more for ★. Tap any cleared stage to replay it for half gold × stars. Replays never offer cards. Each replay that beats your best star record adds half the stage's gold.</p>
    <h3>Rewards & loot</h3><p>A first win deals four rewards: cards you don't own yet and gold pouches of 200–1,000. Claim one, or watch the 5-second mock ad to claim three.</p>
    <h3>Levels</h3><p>Every squad hero earns XP from a win, half on a replay and half again if knocked out. Levels go to 30 and add HP, Skill, Speed and Morale. Unique cards need Lv 3, Rare Lv 6 and Majestic Lv 10.</p>
    <h3>Recovery</h3><p>Damage persists, but injured heroes regenerate 50 HP a minute between battles, even offline. In the stage screen you can also heal at once for gold (0.5 gold per missing HP, 10 minimum, 15% off for the whole squad). Heroes knocked out in a duel are injured for 30 minutes, even after an in-battle revive, then return at 50% HP. Swap a reserve, or revive them early at 50% in Heroes for 50 gems or a 15-second Med-Bay ad (once an hour).</p>
    <h3>Shields before speed</h3><p>All shields go up together, then the fastest fighter goes first. Unused shields normally expire. Attacks hit the front enemy unless a card redirects them.</p>
    <h3>Class matchups · ×1.38 / ×0.68</h3><p>Vanguard (V) beats Skirmisher. Skirmisher (S) beats Marksman and Arcane. Marksman (M) beats Arcane and Vanguard. Arcane (A) beats Vanguard. A strong hit deals 20% more and its target takes 15% more (×1.38). The reverse deals 20% less and takes 15% less (×0.68). The same class is neutral. The letter on each overhead plate is the class.</p>
    <h3>Combos & Last Stand</h3><p>Two or more cards on one fighter add Skill damage. A narrow lethal hit can leave 1 HP. Each card or round costs 1 tick, each hit costs 2. At zero the fighter falls.</p>
    <h3>Bloodmoon Fatigue</h3><p>From round 10 everyone takes 20 true damage at cleanup, through shields, rising by 20 every round.</p>
    ${button('close', 'Got it', 'primary')}</div>`);
}

function cardLine(c, action, disabled, selected = false) {
  const count = profile.inventoryCards[c.id] || 0, stars = profile.stars[c.id] || 1;
  return button(action, `<span class="cost">${c.cost}</span><span class="desc"><b>${c.name}</b>
    <small class="rarity">${c.rarity} · ${poolName(c.pool)}${count ? ` · ★${stars} · ×${count}` : ''}</small>${tag(c)} ${c.text}</span>
    <span class="values">${unit('atk', Math.round(c.attack * starMult(stars)))}${unit('shield', Math.round(c.shield * starMult(stars)))}</span>`,
  `cardline ${c.rarity} ${selected ? 'chosen' : ''}`, disabled);
}

function start(level, debug = false, auto = false) {
  if (!debug && ((level !== profile.frontier && !meta.canReplay(profile, level)) || sheet.dataset.roster !== 'squad' || !meta.canFight(profile))) return;
  sheet.close();
  screen = 'battle';
  $('home').hidden = true;
  $('duel').hidden = false;
  match = meta.encounter(profile, level, Math.floor(Math.random() * 4294967296), debug);
  audio.scene(match.boss ? BOSS : COMBAT);
  match.auto = auto;
  match.stats = { crit: 0, shield: 0, ko: 0, combo: 0 };
  if (profile.skins.arena === 'eclipse') match.arena = 'Eclipse Courtyard';
  battle = createBattle(match);
  stage ||= new Stage($('scene'));
  stage.cue = (c, kind) => audio.strike(c, kind);
  stage.banner = $('match');
  stage.rate = auto ? 4 : profile.rate;
  stage.show(match, battle.fighters, profile.skins);
  settled = false;
  log = [];
  dealt = new Set();
  dealing = new Set();
  // Replays are not campaign progress, so the playtest wrapper never sees them.
  if (!debug && !match.replay) report(match.chapter, match.stage);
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
  disarm();
  plan = [];
  playing = false;
  focus = null;
  stage.units = battle.fighters;
  view = planningView(battle, 0);
  audio.play('energy');
  $('call').textContent = '';
  $('match').innerHTML = `<span>${match.debug ? 'Trial · ' : ''}${stageNumber(match)} · ${match.raid ? 'Grand Raid · ' : ''}${match.title}</span>
    ${match.path || match.difficulty !== 'Normal' ? `<small>${match.difficulty}${match.path ? ' · ' + meta.ROUTES[match.path].title : ''}</small>` : ''}
    ${match.hazard ? `<small>${match.hazard} · ${hazardText[match.hazard]}</small>` : ''}
    ${battle.round >= 9 ? `<small class="hazard">Bloodmoon Fatigue · ${battle.round === 9 ? 'next round' : `−${suddenDeath(battle.round)} HP`}</small>` : ''}`;
  renderPlan();
  hand.scrollLeft = 0;
  deal();
  audio.danger(battle.fighters.some(f => f.hp > 0 && f.hp < f.maxHp * .3));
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
    const armedOwner = armed != null && view.hand.find(c => c.key === armed)?.owner === f.id;
    return `<button data-do="unit:${f.id}" data-owner="${f.id}" aria-label="${f.name}, ${f.hp} of ${f.maxHp} HP, ${f.shield} shield" class="vital ${f.side ? 'enemy' : ''} ${f.hp ? '' : 'fallen'} ${armedOwner ? 'chosen' : ''}" ${playing ? 'disabled' : ''}>
      <b class="long-name">${title}</b><b class="short-name">${short}</b>
      <span class="conditions">${states}${queued ? `<strong>${queued > 1 ? `×${queued}` : '✓'}</strong>` : ''}</span></button>`;
  }).join('');
}

function inspect(id) {
  const f = battle.fighters[id];
  panel(f.name, `<div class="stack"><div class="bio">${portrait(f.hero, !!f.side)}<div><h3>${heroName(f.hero)} · Lv ${f.level}</h3>
    <p>${f.role} · ${f.range}</p><p>${unit('heart', f.hp)} / ${f.maxHp} &nbsp; ${unit('shield', f.shield)}</p></div></div>
    <div class="row">Speed ${Math.round(effectiveSpeed(f))}<b>Skill ${Math.round(effectiveSkill(f))}</b>Morale ${f.morale}</div>
    ${f.ticks ? `<h3>Last Stand · ${f.ticks} ticks</h3>` : ''}
    ${f.status.map(s => `<div class="row"><b class="${s.bad ? 'bad' : ''}">${s.kind} ${s.value > 1 && s.kind !== 'Showdown' ? s.value : ''}</b>${s.next ? 'Next round' : s.turns === Infinity ? 'Ongoing' : `${s.turns} round(s)`}</div>`).join('') || '<p class="muted">No active effects</p>'}
    <h3>Equipped</h3>${match.squads[f.side][f.origin].cards.map(key => `<p><b>${BY_ID[key].name}</b> ${tag(BY_ID[key])} · ${BY_ID[key].text}</p>`).join('')}</div>`, 'close', `${f.side ? 'Enemy' : 'Ally'} · ${lanes[f.slot]} lane`);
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
  const prompt = [null, matchMedia('(pointer: coarse)').matches
    ? 'Tap <b>Pommel Bash</b> (1 energy), then its hero, or drag it there. Then <b>Quick Nock</b> (0).'
    : 'Click or drag <b>Pommel Bash</b> (1 energy) and <b>Quick Nock</b> (0).',
    `Assassin acts first at ${view.enemies[0].speed} Speed. Queue <b>Bulwark Slam</b>: Tank’s shield goes up before any hit lands.`,
    'Queue <b>2 cards on one fighter</b> for a Skill combo. A green <em>▲38%</em> means a strong class matchup.'][guide];
  $('lesson').innerHTML = `<div><small>Training ${guide} / 3</small><div>${ready ? 'Ready! Press <b>Fight</b>. Shields go up before attacks.' : prompt}</div></div>${button('skip', 'Skip', 'link')}`;
  return ready;
}

function battery() {
  const q = quote(battle, 0, plan), picked = focus && view.hand.find(c => c.key === focus.key);
  const desc = picked ? `<b>${picked.card.name}</b> · ${explain(picked.card, { atk: picked.attack, shd: picked.shield, who: picked.user.name })}` : playing ? 'Resolving both squads’ cards…'
    : plan.length ? `${plan.length} queued · Tap a queued card to refund it.` : 'Tap a card, then its hero (hold a card to read it), or Hold to bank energy and hand.';
  const carry = view.round > 1 && view.carried && !playing ? `<span class="banked">Carried Over: +${view.carried}</span>` : '';
  const pips = Array.from({ length: EnergyManager.max }, (_, i) => `<i class="${i < q.energy ? 'charged' : ''}"></i>`).join('');
  $('battery').innerHTML = `<div class="tips"><div class="energy-line"><span class="pips" aria-hidden="true">${pips}</span><small>Round ${battle.round}</small>${carry}</div><div>${desc}</div></div>
    <button data-do="log" class="draw-pile" title="Draw pile · battle log" aria-label="Draw pile, ${battle.teams[0].pile.length} cards. Open the battle log" ${playing ? 'disabled' : ''}>
      ${cardBack()}${cardBack()}${cardBack()}<b>${battle.teams[0].pile.length}</b></button>
    <div class="hand-count">${icon('deck')} ${view.hand.length}/12</div>`;
}
// v9 thumb reach: the energy orb lives in the bottom row, left of Undo.
function orb() {
  const q = quote(battle, 0, plan);
  return `<div class="orb" aria-label="${q.energy} of 10 energy"><b>${q.energy}</b><small>/10</small></div>`;
}

// v7 CardDealAnimator: each new card leaves the draw pile face down at 35%
// size, flies a cubic-bezier arc for 380 ms (90 ms apart), flips over at the
// midpoint and settles into its hand slot with a card-flick sound.
const dealEase = bezier(.3, .7, .25, 1);
let dealt = new Set(), dealing = new Set();
function deal() {
  const fresh = view.hand.filter(c => !dealt.has(c.key));
  for (const c of view.hand) dealt.add(c.key);
  const pile = document.querySelector('#battery .draw-pile')?.getBoundingClientRect();
  if (!fresh.length || !pile || match.auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tray = $('tray').getBoundingClientRect(), sx = pile.left + pile.width / 2, sy = pile.top + pile.height / 2;
  fresh.forEach((c, i) => {
    const el = hand.querySelector(`[data-key="${c.key}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect(), w = r.width, h = r.height;
    const ex = Math.min(tray.right - w / 2, Math.max(tray.left + w / 2, r.left + w / 2)), ey = r.top + h / 2;
    dealing.add(c.key);
    el.classList.add('dealing');
    const fly = document.createElement('div');
    fly.className = 'deal-flyer';
    Object.assign(fly.style, { width: w + 'px', height: h + 'px' });
    fly.innerHTML = `<div class="deal-inner"><div class="deal-face">${el.outerHTML}</div><div class="deal-face deal-back">${cardBack()}</div></div>`;
    const face = fly.querySelector('.bcard');
    face.classList.remove('dealing');
    face.removeAttribute('data-do');
    $('game').append(fly);
    // Sampled cubic bezier: rise out of the pile, arc over, drop into the slot.
    const lift = Math.max(60, h * .55), frames = [], turns = [];
    for (let k = 0; k <= 16; k++) {
      const t = dealEase(k / 16), u = 1 - t;
      const x = u ** 3 * sx + 3 * u * u * t * sx + 3 * u * t * t * ex + t ** 3 * ex;
      const y = u ** 3 * sy + 3 * u * u * t * (sy - lift) + 3 * u * t * t * (ey - lift) + t ** 3 * ey;
      const s = DEAL.scale + (1 - DEAL.scale) * t, flip = Math.min(1, Math.max(0, (k / 16 - .32) / .36));
      frames.push({ offset: k / 16, transform: `translate(${x - w / 2}px, ${y - h / 2}px) scale(${s})` });
      turns.push({ offset: k / 16, transform: `rotateY(${180 * (1 - flip * flip * (3 - 2 * flip))}deg)` });
    }
    const timing = { duration: DEAL.duration, delay: i * DEAL.stagger, fill: 'both', easing: 'linear' };
    fly.animate(frames, timing);
    fly.firstElementChild.animate(turns, timing).finished.then(() => {
      fly.remove();
      dealing.delete(c.key);
      hand.querySelector(`[data-key="${c.key}"]`)?.classList.remove('dealing');
    });
    setTimeout(() => audio.play('flick'), i * DEAL.stagger);
  });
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
  // v7: the hand uses the shared card face. The art chip shows the queue
  // position, or the class matchup against the card's first enemy.
  hand.innerHTML = view.hand.map((c, i) => {
    const { card, user } = c, index = plan.indexOf(c.key), picked = index >= 0;
    const ok = picked || quote(battle, 0, plan.concat(c.key)).valid;
    const price = card.discountCombo && !c.cost && !plan.some(k => k !== c.key && view.hand.find(h => h.key === k).owner === c.owner) ? 1 : c.cost;
    const foe = ALLY_RULES.has(card.targetRule) ? view.enemies[0] : c.targets.find(t => t && t.side !== user.side);
    const m = c.attack > 0 && foe ? matchup(user.role, foe.role) : 'neutral';
    const chip = picked ? `<span class="bc-chip">${index + 1}</span>` : m === 'neutral' ? ''
      : `<span class="bc-chip ${m}">${m === 'strong' ? '▲' : '▼'}${Math.round(Math.abs(MATCHUP[m].net - 1) * 100)}%</span>`;
    const hint = guide && !ready && !picked && i < (match.level === 2 ? 1 : 2);
    return cardVisual(card, { action: `card:${c.key}`, atk: c.attack, shd: c.shield, cost: price, who: user.name, hero: user.hero, tagline: user.name, chip,
      pressed: picked, disabled: playing || c.disabled || !ok, attrs: `data-owner="${user.id}" data-key="${c.key}"`,
      cls: `card ${ok ? '' : 'dim'} ${hint ? 'hint' : ''} ${dealing.has(c.key) ? 'dealing' : ''} ${armed === c.key ? 'armed' : ''}`,
      label: `${card.name}, ${price} energy, ${user.name}, ${targetLabels[card.targetRule][1]}${m === 'neutral' ? '' : `, ${m} matchup`}` });
  }).join('');
  stage.queued = playing ? null : plan.map(key => view.hand.find(c => c.key === key)).filter(Boolean)
    .map(c => ({ owner: c.owner, cost: c.cost, rarity: c.card.rarity }));
  hand.scrollLeft = scroll;
  fitHand();
  $('command').innerHTML = `${orb()}${button('undo', `${icon('undo')} Undo`, 'undo', !plan.length || playing)}
    ${button('fight', playing ? 'Resolving…' : plan.length || !ready ? `${icon('fight', 22)} Fight ${plan.length ? `<span>${plan.length}</span>` : ''}` : `${icon('energy', 20)} Hold`, `primary ${guide && ready ? 'glow' : ''}`, !ready || playing)}
    ${guide && !plan.length && !playing ? button('hold', icon('energy', 17) + 'Hold', 'undo') : ''}`;
  arrows();
}

// v9: under 900 px the hand shows a whole number of cards, sized and spaced
// so a snapped page never cuts a card at either edge (style.css #hand.fitted).
function fitHand() {
  const cards = hand.querySelectorAll('.bcard'), fitted = innerWidth < 900 && cards.length > 0;
  hand.classList.toggle('fitted', fitted);
  if (!fitted) return;
  const width = hand.clientWidth, natural = Math.max(64, (hand.clientHeight - 16) * .7), min = 6;
  const n = Math.max(1, Math.min(cards.length, Math.round((width + min) / (natural + min))));
  const w = Math.min(natural, (width - n * min) / n);
  hand.style.setProperty('--card-w', w.toFixed(2) + 'px');
  hand.style.setProperty('--hand-gap', ((width - n * w) / n).toFixed(2) + 'px');
}
function arrows() {
  const pages = document.querySelectorAll('#tray .page');
  pages[0].hidden = hand.scrollLeft <= 2;
  pages[1].hidden = hand.scrollLeft + hand.clientWidth >= hand.scrollWidth - 2;
}
// v9 tap-to-select: a first tap arms a card (gold lift, the owner ringed with
// forecast arcs and "Tap an Ally Hero to Equip"); tapping that hero on the
// stage or in the strip, or the card again, queues it. Tapping a queued card
// still refunds it, and tapping empty arena cancels.
function tapCard(key) {
  if (playing) return;
  if (plan.includes(key) || armed === key || (clickKind !== 'touch' && clickKind !== 'pen')) {
    disarm();
    return toggle(key);
  }
  arm(key);
}
function arm(key) {
  const entry = view.hand.find(c => c.key === key);
  if (!entry) return;
  armed = key;
  focus = entry;
  const forecast = forecastPlay(key);
  renderPlan();
  stage.preview(entry.owner, forecast);
  $('arena').dataset.drop = forecast?.invalid || `Tap an Ally Hero to Equip · ${entry.user.name}`;
  $('arena').classList.add('drop-ready', 'tap-armed');
}
function disarm() {
  if (armed == null) return;
  armed = null;
  stage?.preview(null);
  $('arena').classList.remove('drop-ready', 'drop-hot', 'tap-armed');
  delete $('arena').dataset.drop;
  for (const el of document.querySelectorAll('.vital.chosen, #hand .armed')) el.classList.remove('chosen', 'armed');
}
function tapHero(id) {
  const entry = view.hand.find(c => c.key === armed), unit = battle.fighters[id];
  if (!entry) return disarm();
  if (id === entry.owner) {
    const key = armed;
    disarm();
    return toggle(key);
  }
  toast(unit && unit.side === entry.user.side ? `${entry.card.name} belongs to the ${entry.user.name}` : 'Tap an Ally Hero to Equip');
}
// The living fighter under a viewport point (the nearest box centre wins).
function heroAt(x, y) {
  let best = null, gap = Infinity;
  for (const f of battle.fighters) {
    const b = stage.hitBox(f.id);
    if (!b || x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
    const d = Math.abs(x - (b.left + b.right) / 2);
    if (d < gap) { gap = d; best = f.id; }
  }
  return best;
}
function toggle(key) {
  if (playing) return;
  focus = view.hand.find(c => c.key === key);
  const proposed = plan.includes(key) ? plan.filter(k => k !== key) : [...plan, key];
  const q = quote(battle, 0, proposed);
  if (q.valid) {
    audio.play(proposed.length > plan.length ? 'snap' : 'unsnap');
    plan = proposed;
  }
  else if (plan.includes(key)) {
    // Removing a credit can make a later play unaffordable. Refund it too.
    plan = [];
    for (const k of proposed) if (quote(battle, 0, [...plan, k]).valid) plan.push(k);
    toast('Dependent cards returned to hand');
  }
  else toast(q.reason);
  renderPlan();
}

async function fight(hold = false) {
  if (playing || settled || (hold ? plan.length : !lesson())) return;
  disarm();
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
  audio.clash(true);
  await stage.play(events, c => {
    audio.action(c);
    audio.danger(c.units.some(f => f.hp > 0 && f.hp < f.maxHp * .3));
    vitals(c.units);
    $('call').textContent = c.enteredLastStand ? 'Last Stand' : `${c.isCrit ? 'Critical · ' : ''}${actionLabel(c)}`;
  });
  audio.clash(false);
  if (match !== active) return;
  battle = next;
  if (battle.winner === 1 && !match.debug && secondChance(battle)) chancePanel();
  else if (battle.winner !== null) finish(battle.winner === 0);
  else planning();
}
function chancePanel() {
  panel('Tactical second chance', `<div class="stack"><p>Once per boss fight, revive your squad at 30% HP for the next round.</p>
    ${button('revive', 'Revive · mock ad', 'primary')}${button('concede', 'Accept defeat')}</div>`, '');
}

function finish(won) {
  if (settled) return;
  settled = true;
  planner?.terminate();
  playing = false;
  audio.stinger(won);
  if (!match.debug) {
    if (!match.replay) report(match.chapter, match.stage, won ? 'won' : 'game over');
    loot = meta.reward(profile, match, won, battle);
    persist();
  } else loot = null;
  result(won);
}
// Stars pop in one by one with a chime each; three add a fanfare. A victory
// celebrates once: reopening the summary or picking a card shows them still.
const starNote = stars => ['', 'Base gold · 2 heroes lost', '+20% gold · 1 hero lost', '+50% gold · no heroes lost'][stars];
function cheer(reward) {
  if (!reward?.stars || cheered === reward) return false;
  cheered = reward;
  audio.stars(reward.stars, STAR_POP.start, STAR_POP.gap);
  return true;
}
function victoryStars(reward, celebrate) {
  return `<div class="victory-stars">${starRow(reward.stars, 42, celebrate)}
    <small>${starNote(reward.stars)}${reward.newBest && reward.previousStars ? ' · <b class="new-best">New best</b>' : ''}</small></div>`;
}
function result(won) {
  if (won && profile.pendingDraft) return showDraft(true);
  const caption = `${match.debug ? 'Trial · ' : ''}${stageNumber(match)} · ${match.title} · ${battle.round} rounds`;
  const replay = won && loot?.replay, celebrate = won && cheer(loot);
  const math = replay ? `<div class="gold-math"><span>${unit('coin', loot.baseGold)} × ½ replay × ${meta.STAR_GOLD[loot.stars]} stars</span><b>${unit('coin', loot.gold)}</b></div>
    ${loot.starBonus ? `<div class="gold-math bonus"><span>${icon('star', 15)} New star record bonus</span><b>+${unit('coin', loot.starBonus)}</b></div>` : ''}` : '';
  panel(won ? 'Victory' : 'Defeat', `<div class="stack result">
    ${won && loot?.stars ? victoryStars(loot, celebrate) : `<div class="trophy ${won ? '' : 'bad'}">${icon(won ? 'crown' : 'shield', 56)}</div>`}
    ${replay ? '<p class="replay-done">STAGE REPLAY COMPLETE — CARDS ALREADY CLAIMED</p>' : ''}
    ${loot ? `<div class="payout">${unit('coin', loot.gold * (loot.doubled ? 2 : 1) + (loot.starBonus || 0))} ${loot.gems ? unit('gem', loot.gems) : ''}</div>${math}
      ${xpRows(loot.heroes)}${!loot.heroes && loot.trained.length ? `<small>Level up · ${loot.trained.join(', ')}</small>` : ''}
      ${loot.defeated.map(id => `<div class="row"><b>${heroName(id)}</b>${heroStatus(profile,id)}</div>`).join('')}` : '<p>Trial complete</p>'}
    <div class="split">${button('log', 'Battle log')}${match.replay ? button('replay', `${icon('refresh', 16)} Replay again`) : ''}${button(`chapter:${match.level}`, 'Campaign')}</div>${button('lobby','Main Menu')}</div>`, '', caption);
  if (celebrate) animateXp(loot.heroes);
}

// v8.2 victory XP: a row per squad hero with its level and XP bar. A fresh
// victory fills each bar from the old total, with LEVEL UP! at each level.
const xpPercent = (xp, level) => level >= meta.MAX_LEVEL ? 100 : Math.min(100, 100 * xp / meta.xpToNext(level));
function xpRows(list) {
  if (!list?.length) return '';
  return `<div class="xp-rows">${list.map(h => {
    const max = h.to.level >= meta.MAX_LEVEL;
    return `<div class="xp-row" data-hero="${h.hero}">${badge(h.hero)}<span class="xp-who"><b>${heroName(h.hero)}</b><small class="xp-level">Lv ${h.to.level}${max ? ' · Max' : ''}</small></span>
      <span class="xp-bar"><i style="width:${xpPercent(h.to.xp, h.to.level).toFixed(1)}%"></i></span>
      <span class="xp-gain">+${h.gained} XP${h.fell ? '<small>½ · knocked out</small>' : ''}</span>${h.levels ? '<b class="level-up">LEVEL UP!</b>' : ''}</div>`;
  }).join('')}</div>`;
}
async function animateXp(list, delay = 650) {
  if (!list?.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rows = list.map(h => [h, sheet.querySelector(`.xp-row[data-hero="${h.hero}"]`)]).filter(([, row]) => row);
  for (const [h, row] of rows) {
    row.querySelector('.xp-bar i').style.width = `${xpPercent(h.from.xp, h.from.level)}%`;
    row.querySelector('.xp-level').textContent = `Lv ${h.from.level}`;
    row.querySelector('.level-up')?.classList.add('pending');
  }
  await new Promise(done => setTimeout(done, delay));
  rows.forEach(async ([h, row], n) => {
    const fill = row.querySelector('.xp-bar i'), label = row.querySelector('.xp-level'), burst = row.querySelector('.level-up');
    let level = h.from.level, from = xpPercent(h.from.xp, level);
    for (let i = 0; i <= h.levels && row.isConnected; i++) {
      const last = i === h.levels, to = last ? xpPercent(h.to.xp, h.to.level) : 100;
      fill.style.width = `${to}%`;
      await fill.animate([{ width: `${from}%` }, { width: `${to}%` }], { duration: last ? 650 : 480, delay: i ? 0 : n * 150, easing: 'cubic-bezier(.3, .7, .3, 1)' }).finished;
      if (last) break;
      level++;
      from = 0;
      label.textContent = `Lv ${level}`;
      burst?.classList.replace('pending', 'burst');
      audio.play('chime');
    }
    label.textContent = `Lv ${h.to.level}${h.to.level >= meta.MAX_LEVEL ? ' · Max' : ''}`;
  });
}

// v8.2 victory loot: four slots dealt face-down from the chest, each arcing
// into place and flipping face-up with a rarity glow (450 ms, 110 ms apart).
export const LOOT_DEAL = Object.freeze({ duration: 450, stagger: 110, scale: .3 });
let dealtLoot = null;
function lootSlot(d, slot, i) {
  const selected = d.selectedIndices.includes(i), full = !d.picksRemaining;
  const face = meta.isGoldSlot(slot) ? goldVisual(slot.gold, { action: `claim:${i}`, cls: `prize ${selected ? 'taken' : ''}`, pressed: selected,
    disabled: full && !selected, caption: selected ? `Claimed ${icon('check', 15)}` : `Pick ${i + 1}` }) : prize(profile, slot.id, i, selected, full);
  return `<div class="loot-slot" data-loot="${i}"><div class="loot-inner">${face}${cardBack('loot-back')}</div></div>`;
}
// On a short screen the loot sits below the stars and XP bars: the slots
// wait, hidden, until a fifth of the grid scrolls into view, then deal.
function dealLoot() {
  const grid = sheet.querySelector('.loot-grid');
  if (!grid || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  grid.classList.add('waiting');
  const seen = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    seen.disconnect();
    grid.classList.remove('waiting');
    if (grid.isConnected) flyLoot(grid);
  }, { threshold: .2 });
  seen.observe(grid);
}
function flyLoot(grid) {
  const chest = sheet.querySelector('.loot-chest'), slots = [...grid.querySelectorAll('.loot-slot')];
  if (!chest || !slots.length) return;
  const box = chest.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2, T = LOOT_DEAL;
  chest.classList.add('opening');
  grid.classList.add('dealing');
  audio.play('chime');
  slots.forEach((slot, i) => {
    const r = slot.getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const lift = Math.max(40, r.height * .3), path = [], turn = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, e = dealEase(t), flip = Math.min(1, Math.max(0, (t - .3) / .45));
      path.push({ offset: t, transform: `translate(${dx * (1 - e)}px, ${dy * (1 - e) - lift * 4 * e * (1 - e)}px) scale(${T.scale + (1 - T.scale) * e})` });
      turn.push({ offset: t, transform: `rotateY(${180 * (1 - flip * flip * (3 - 2 * flip))}deg)` });
    }
    const timing = { duration: T.duration, delay: 120 + i * T.stagger, fill: 'backwards', easing: 'linear' };
    slot.animate(path, timing);
    slot.firstElementChild.animate(turn, timing).finished.then(() => slot.classList.add('revealed'), () => {});
    setTimeout(() => audio.play('flick'), 120 + i * T.stagger + T.duration * .55);
  });
  setTimeout(() => { grid.classList.remove('dealing'); chest.classList.remove('opening'); }, 120 + slots.length * T.stagger + T.duration);
}

function showDraft(celebrate = false) {
  const d = profile.pendingDraft;
  if (!d) return;
  celebrate = celebrate && cheer(d);
  const { chapter, stage: n } = chapterOf(d.level);
  const extras = [d.crate && 'Boss crate · Rare+ offered', d.welcome && 'Training bonus · +500 gold',
    d.defeated.length && `Recovering: ${d.defeated.map(heroName).join(', ')}`].filter(Boolean).join(' · ');
  const levelled = !d.heroes && d.trained.length ? ` Level up: ${d.trained.join(', ')}` : '';
  const awards = `${d.stars ? victoryStars(d, celebrate) : ''}<div class="payout">${unit('coin', d.gold * (d.doubled ? 2 : 1))}${d.gems ? unit('gem', d.gems) : ''}</div>
    ${xpRows(d.heroes)}${extras || levelled ? `<p class="bonus-cards">${extras}${levelled}</p>` : ''}`;
  const reroll = !d.rerolled && !d.hasWatchedAd && !d.selectedIndices.length ? button('reroll:gold', `${icon('refresh', 16)} Reroll ${unit('coin', meta.REROLL_PRICE)}`, '', profile.gold < meta.REROLL_PRICE) : '';
  const proceed = d.boss ? 'Claim & Proceed to Next Campaign' : 'Claim & Proceed';
  panel('Victory', `<div class="draft-contents">${awards}
    <h3>Pick ${d.maxPicks} of ${d.offeredCards.length} · ${d.picksRemaining} remaining</h3>
    <div class="loot-table"><div class="loot-chest" aria-hidden="true">${icon('chest', 42)}<i></i></div>
      <div class="loot-grid" aria-label="Victory loot">${d.offeredCards.map((slot, i) => lootSlot(d, slot, i)).join('')}</div></div>
    ${d.hasWatchedAd ? '<b class="extra-picks">Reward granted! +2 extra picks</b>' : button('pick-ad', `${icon('play',17)} Watch Ad to Pick 3 Rewards (1 → 3 picks)`, 'primary pick-ad')}
    ${d.boss ? `<div class="gate-title">${icon('crown')} Chapter ${chapter+1} · ${meta.region(chapter+1)}</div>` : ''}
    ${button('proceed', `${proceed} ${icon('right')}`, 'proceed', d.picksRemaining !== 0)}
    <div class="draft-actions">${reroll}${!d.doubled && profile.daily.doubled < 5 ? button('double', `${icon('play', 15)} 2× gold · mock ad`) : ''}${match ? button('log', 'Battle log') : ''}</div>
    </div>`, '', `${chapter}-${n} · ${d.title} · ${d.difficulty}`, true);
  sheet.classList.add('draft');
  if (dealtLoot !== d.offeredCards) { dealtLoot = d.offeredCards; dealLoot(); }
  if (celebrate) animateXp(d.heroes);
}
function reroll(payment) {
  if (!profile.pendingDraft || profile.pendingDraft.rerolled || profile.pendingDraft.selectedIndices.length) return;
  const update = () => { if (meta.rerollDraft(profile, payment)) persist(); showDraft(); };
  if (payment === 'ad') ad('Reroll rewards', update, 2.4, showDraft); else update();
}

// Heroes, recruiting and the shops get the tavern theme. The map, the stage
// modal and the deck editor keep the adventure theme; battles set their own.
function soundscape() {
  // An ad replaces the sheet but not the screen behind it, so keep its theme.
  if (match || audio.ducked) return;
  const tavern = sheet.open && (sheet.dataset.camp || ['heroes', 'recruit'].includes(sheet.dataset.roster));
  audio.scene(tavern ? TAVERN : MENU);
}
function act(action) {
  route(action);
  soundscape();
}
function route(action) {
  const [key, value, more] = action.split(':');
  switch (key) {
    case 'settings': settings(); break;
    case 'debug': debug(); break;
    case 'jump': case 'auto': debugStart(key === 'auto'); break;
    case 'add-gold': profile.gold += 10000; persist(); debug(); break;
    case 'add-gems': profile.gems += 1000; persist(); debug(); break;
    case 'unlock':
      for (const c of CARDS) meta.grant(profile, c.id, 5);
      persist(); toast(`${CARDS.length} cards unlocked · 5 copies each`); break;
    case 'reset': panel('Reset local save?', `<div class="stack"><p>Erase your Vanguard Duel collection and campaign on this device?</p>
      ${button('wipe', 'Reset save', 'danger')}${button('debug', 'Cancel')}</div>`, 'debug'); break;
    case 'wipe': initProfile(meta.newProfile()); persist(); break;
    case 'rules': rules(); break;
    case 'close': if (match && settled) result(battle.winner === 0); else close(); break;
    case 'lobby': lobby(); break;
    case 'chapter': home(+value); break;
    case 'level': stagePanel(+value, more || null); break;
    case 'paths': routes(); break;
    case 'scout-enemy': scout(); break;
    case 'difficulty': difficulty(); break;
    case 'mode':
      if (Object.hasOwn(meta.DifficultyMode, value)) { profile.difficulty = value; persist(); home(selected, 0, true); }
      break;
    case 'home': case 'campaign': home(); break;
    case 'rate':
      profile.rate = profile.rate === 1 ? 1.5 : 1;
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
    case 'fight-stage': start(prepared ?? selected); break;
    case 'replay': {
      if (!match?.replay) break;
      const { level, path } = match;
      home(level);
      stagePanel(level, path);
      break;
    }
    case 'card': tapCard(+value); break;
    case 'aim':
      battle = focusPart(battle, value);
      view = planningView(battle, 0);
      planBoss(); renderPlan(); break;
    case 'undo': if (plan.length) toggle(plan.at(-1)); break;
    case 'prev': case 'next': hand.scrollBy({ left: (key === 'prev' ? -1 : 1) * hand.clientWidth * (hand.classList.contains('fitted') ? 1 : .7), behavior: 'smooth' }); break;
    case 'unit': if (armed != null && !playing) tapHero(+value); else inspect(+value); break;
    case 'log': journal(); break;
    case 'fight': fight(); break;
    case 'hold': fight(true); break;
    case 'leave':
      if (match.debug) home();
      else panel('Concede duel?', `<div class="stack"><p>This counts as a loss.</p>${button('concede', 'Concede', 'danger')}${button('close', 'Keep fighting')}</div>`);
      break;
    case 'concede': battle.winner = 1; finish(false); break;
    case 'ad-claim': endAd(true); break;
    case 'ad-skip': endAd(false); break;
    case 'double': ad('Double battle gold', () => { meta.doubleGold(profile, profile.pendingDraft); persist(); showDraft(); }, 2.4, showDraft); break;
    case 'revive': ad('Tactical second chance', () => {
      battle = secondChance(battle);
      sheet.close();
      stage.pause(false);
      planning();
    }, 2.4, chancePanel); break;
    case 'pick-ad':
      if (!profile.pendingDraft?.hasWatchedAd) ad('Unlock two more permanent picks', () => {
        if (meta.extraPicks(profile)) persist(); showDraft();
      }, 5, showDraft);
      break;
    case 'reroll': reroll(value); break;
    case 'claim': if (meta.claimDraft(profile, +value)) { persist(); showDraft(); } break;
    case 'proceed': {
      const previous = profile.pendingDraft?.level, pouches = meta.pickedGold(profile.pendingDraft);
      const next = meta.proceed(profile);
      if (next) { persist(); home(next, previous); if (pouches) toast(`+${amount(pouches)} gold from the loot`); }
      break;
    }
    case 'decks': case 'deck': case 'slot': case 'equip': case 'compatible': equipment.act(key, value); break;
    default: menus.act(key, value, more);
  }
}

export function mount(progress) {
  report = progress;
  initProfile(meta.load());
  audio.attach();
  // v8.2: heroes regenerate every second out of battle (and offline, by
  // timestamp). Numbers, timers and heal prices update in place; a hero who
  // reaches full HP or returns from a knockout re-renders the open screen,
  // after any drag in progress.
  let stale = false;
  function rerender() {
    if (sheet.classList.contains('drag-armed')) { stale = true; return; }
    stale = false;
    if (sheet.open && sheet.dataset.roster) menus.roster.refresh();
    else if (!sheet.open && screen === 'menu') lobby();
    else if (!sheet.open && screen === 'map') home(selected, 0, true);
  }
  function heartbeat() {
    if (document.hidden) return;
    const now = Date.now();
    const hurt = Object.keys(profile.roster).filter(id => meta.injured(profile.roster[id]));
    const back = meta.recover(profile, now), full = hurt.some(id => !meta.injured(profile.roster[id]));
    if (back || full) persist();
    if (back || full || stale) rerender();
    liveHealth(now);
    let expired = false;
    for (const timer of document.querySelectorAll('time[data-recover]')) {
      const live = +timer.dataset.recover > now;
      timer.textContent = live ? remainingHpTime(+timer.dataset.recover, now) : 'Ready';
      if (!live && timer.hasAttribute('data-refresh')) expired = true;
    }
    // The hourly Med-Bay ad came back: re-enable its button.
    if (expired && sheet.open && sheet.dataset.roster) menus.roster.refresh();
    if (sheet.open) menus.tick();
  }
  setInterval(heartbeat, 1000);
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('paused', document.hidden);
    if (!document.hidden) heartbeat();
  });
  let drag = null, swallow = false;
  document.addEventListener('pointerdown', e => { lastPointer = e.pointerType || 'mouse'; }, true);
  document.addEventListener('click', e => {
    if (swallow) { swallow = false; return; }
    clickKind = e.detail === 0 ? 'keyboard' : lastPointer;
    const target = e.target.closest('[data-do]');
    if (target && !target.disabled) { audio.play('select'); act(target.dataset.do); }
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); if (sheet.querySelector('[data-do="close"]')) act('close'); });
  hand.addEventListener('scroll', arrows, { passive: true });
  new ResizeObserver(() => { fitHand(); arrows(); }).observe(hand);
  for (const b of document.querySelectorAll('.page')) b.innerHTML = icon(b.classList.contains('prev') ? 'left' : 'right', 23);
  // Horizontal movement belongs to native scrolling; vertical drags queue the
  // card on its owner, with a tap/keyboard path for every action.
  document.addEventListener('pointerdown', () => { swallow = false; }, true);
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
    sheet.addEventListener(type, e => {
      const prep = sheet.dataset.roster === 'squad';
      if (equipment.onPointer(e, prep ? menus.roster.dropCard : undefined, prep ? menus.roster.previewDeck : null)) swallow = true;
      const card = e.target.closest('.prize:not(:disabled)');
      if (card && type === 'pointermove') {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--tilt-x', `${(0.5 - (e.clientY - rect.top) / rect.height) * 15}deg`);
        card.style.setProperty('--tilt-y', `${((e.clientX - rect.left) / rect.width - 0.5) * 16}deg`);
      }
    });
  }
  // v5 drag-and-drop: lift a card upward and an exact copy follows the
  // pointer; the arena lights up, the owner and its predicted targets are
  // marked, and releasing over the arena queues it. Sideways swipes keep
  // scrolling the hand natively; tap and keyboard still toggle.
  // v9 hold-to-inspect: a 220 ms press that stays within 10 px opens the
  // card inspector; releasing closes it without playing, sliding up 18 px
  // turns it into the drag. Unaffordable cards can be inspected, not dragged.
  let holdTimer = 0;
  hand.addEventListener('pointerdown', e => {
    const card = e.target.closest('.card');
    if (!card || playing || e.button > 0) return;
    drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, key: +card.dataset.key, locked: card.disabled };
    clearTimeout(holdTimer);
    const d = drag;
    holdTimer = setTimeout(() => { if (drag === d && !d.ghost && !d.moved) openInspector(d); }, HOLD.delay);
  });
  hand.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.inspecting) {
      if (drag.locked || holdStep({ inspecting: true, dx, dy }) !== 'drag') return;
      closeInspector(drag);
      lift(drag, e);
      follow(drag, e);
      return;
    }
    if (!drag.ghost) {
      if (holdStep({ dx, dy }) === 'move') { drag.moved = true; clearTimeout(holdTimer); }
      const up = -dy, side = Math.abs(dx);
      if (up < 12 || up < side) { if (side > 14) drag = null; return; }
      if (drag.locked) return;
      lift(drag, e);
    }
    follow(drag, e);
  });
  const release = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    clearTimeout(holdTimer);
    if (d.inspecting) {
      closeInspector(d);
      swallow = true;
      return;
    }
    if (!d.ghost) return;
    swallow = true;
    drop(d, e.type === 'pointerup' && overOwner(d, e));
  };
  hand.addEventListener('pointerup', release);
  hand.addEventListener('pointercancel', release);
  // v9: with a card armed, tapping its hero on the stage queues it; tapping
  // empty arena cancels.
  $('arena').addEventListener('click', e => {
    if (armed == null || playing || e.target.closest('button, a')) return;
    const id = heroAt(e.clientX, e.clientY);
    if (id == null) return disarm();
    tapHero(id);
  });
  // A long press must not open the browser's own menu or select text.
  hand.addEventListener('contextmenu', e => { if (e.target.closest('.card')) e.preventDefault(); });
}

function openInspector(d) {
  const entry = view.hand.find(c => c.key === d.key), box = $('inspector');
  if (!entry || !box) return;
  d.inspecting = true;
  // Keep the release on this card even if the pointer leaves the hand.
  try { d.card.setPointerCapture(d.id); } catch { /* pointer already gone */ }
  box.innerHTML = inspectorHtml(entry, { queued: view.hand.filter(c => plan.includes(c.key)), enemies: view.enemies });
  box.style.width = Math.min(380, innerWidth - 16) + 'px';
  box.hidden = false;
  const pos = inspectorBox($('tray').getBoundingClientRect(), { width: Math.min(380, innerWidth - 16), height: box.offsetHeight },
    { width: innerWidth, height: innerHeight });
  Object.assign(box.style, { left: pos.left + 'px', top: pos.top + 'px', width: pos.width + 'px' });
  box.dataset.place = pos.place;
  d.card.classList.add('inspected');
  audio.play('hover');
}
function closeInspector(d) {
  d.inspecting = false;
  d.card?.classList.remove('inspected');
  const box = $('inspector');
  if (box) box.hidden = true;
}

// v7: a card is dropped on the hero who holds it. Each copy in the squad
// deck belongs to one hero, so that hero is the only valid target.
function overOwner(d, e) {
  const box = d.owner != null && stage.hitBox(d.owner);
  return Boolean(box && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom);
}
// Unopposed forecast of one card for the drag preview: the queue so far plus
// this card, no enemy cards and no crit roll. Per fighter: HP before and
// after this card's hits, healing and shield.
const RANDOM_RULES = new Set(['TARGET_RANDOM', 'TARGET_PAIR', 'TARGET_BOUNCE']);
function forecastPlay(key) {
  const entry = view.hand.find(c => c.key === key);
  if (!entry) return null;
  const keys = plan.includes(key) ? plan : [...plan, key], q = quote(battle, 0, keys);
  if (!q.valid) return { invalid: q.reason, lines: [] };
  let events;
  try { ({ events } = resolveRound(battle, [keys, []], true, { preview: true })); } catch { return null; }
  const first = events.findIndex(e => e.key === key && e.type !== 'shield'), last = events.findLastIndex(e => e.key === key);
  const hp = (i, id) => i < 0 ? battle.fighters[id].hp : events[i].units[id].hp, lines = new Map();
  for (const e of events) {
    if (e.key !== key) continue;
    const id = e.targetId, line = lines.get(id) || { id, hit: false, healed: 0, shield: 0 };
    lines.set(id, line);
    if (e.type === 'hit' && !line.hit) Object.assign(line, { hit: true, matchup: e.matchup, before: hp(first - 1, id), after: hp(last, id) });
    if (e.healed) line.healed += e.healed;
    if (e.type === 'shield') line.shield += e.amount;
  }
  for (const line of lines.values()) if (line.hit) line.lethal = !line.after;
  return { lines: [...lines.values()].filter(l => l.hit || l.healed || l.shield), random: RANDOM_RULES.has(entry.card.targetRule) || Boolean(entry.card.aim === 'random') };
}
function lift(d, e) {
  disarm();
  const rect = d.card.getBoundingClientRect(), ghost = d.card.cloneNode(true);
  d.card.setPointerCapture(d.id);
  ghost.removeAttribute('data-do');
  ghost.inert = true;
  ghost.classList.add('card-ghost');
  Object.assign(d, { ghost, rect, dx: e.clientX - rect.left, dy: e.clientY - rect.top, lastX: e.clientX });
  // Position uses the translate property so the hot scale shrinks the copy
  // around the grab point instead of scaling its distance from the corner.
  Object.assign(ghost.style, { width: rect.width + 'px', height: rect.height + 'px', left: '0px', top: '0px', translate: `${rect.left}px ${rect.top}px` });
  ghost.style.setProperty('--grab-x', d.dx + 'px');
  ghost.style.setProperty('--grab-y', d.dy + 'px');
  $('game').append(ghost);
  d.card.classList.add('lifted');
  const entry = view.hand.find(c => c.key === d.key);
  Object.assign(d, { owner: entry?.owner, name: entry?.user.name, hot: false });
  $('arena').dataset.drop = `Drop on the ${d.name}`;
  $('arena').classList.add('drop-ready');
  document.querySelector(`.vital[data-owner="${d.card.dataset.owner}"]`)?.classList.add('chosen');
  stage.preview(d.owner);
  audio.play('select');
}
function follow(d, e) {
  const tilt = Math.max(-12, Math.min(12, (e.clientX - d.lastX) * 1.4)), hot = overOwner(d, e);
  d.lastX = e.clientX;
  d.ghost.style.translate = `${e.clientX - d.dx}px ${e.clientY - d.dy}px`;
  d.ghost.style.rotate = `${tilt}deg`;
  if (hot !== d.hot) {
    // Over the hero: arcs to each target, coloured by matchup, with the
    // forecast HP. The forecast is computed once per drag.
    d.hot = hot;
    if (hot) d.forecast ||= forecastPlay(d.key);
    stage.preview(d.owner, hot ? d.forecast : null);
    $('arena').dataset.drop = hot ? d.forecast?.invalid || 'Release to queue' : `Drop on the ${d.name}`;
    if (hot) audio.play('hover');
  }
  d.ghost.classList.toggle('hot', hot);
  d.ghost.classList.toggle('invalid', hot && Boolean(d.forecast?.invalid));
  $('arena').classList.toggle('drop-hot', hot);
}
function drop(d, play) {
  $('arena').classList.remove('drop-ready', 'drop-hot');
  delete $('arena').dataset.drop;
  document.querySelector('.vital.chosen')?.classList.remove('chosen');
  stage.preview(null);
  const queued = plan.includes(d.key);
  if (play && !queued) toggle(d.key);
  const done = play && plan.includes(d.key), owner = done && stage.actors?.[view.hand.find(c => c.key === d.key)?.owner];
  const scene = $('scene').getBoundingClientRect(), g = d.ghost, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!done) d.card.classList.remove('lifted');
  if (play && queued) toast('Already queued · tap it to withdraw');
  if (reduced) return g.remove();
  // A played card shrinks into its hero's chest; a cancelled one flies home.
  // The grab point is the transform origin, so the end translate offsets it.
  const cs = getComputedStyle(g), w = d.rect.width, h = d.rect.height;
  const end = owner ? { translate: `${scene.left + owner.px - d.dx - .3 * (w / 2 - d.dx)}px ${scene.top + owner.py - .36 * h - d.dy - .3 * (h / 2 - d.dy)}px`, scale: '.3', opacity: 0 }
    : { translate: `${d.rect.left}px ${d.rect.top}px`, scale: '1', opacity: 1 };
  g.animate([{ translate: cs.translate, rotate: cs.rotate, scale: cs.scale, transform: cs.transform, opacity: 1 }, { ...end, rotate: '0deg', transform: 'none' }],
    { duration: owner ? 280 : 200, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' }).finished.finally(() => g.remove());
}
