// Pet Defense — UI, input and main loop.
import { TILE, FIELD_W, FIELD_H, PETS, PET, TRAITS, COMBOS, DIFFS, PESTS, BOSSES, fxText, upgradeCost } from './data.js';
import { S, newGame, update, placePet, placeBlock, petAt, upgrade, upgradeState, sell, synergy, useAbility, activeCap, startWave, ACTIVE_CD } from './engine.js';
import { render, loadImages, traitIconURL, PATH_COLORS } from './render.js';
import { unlockAudio, sfx, audio, setMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('field');
const ctx = canvas.getContext('2d');
const modal = $('modal'), modalBody = $('modalBody');
const placeCard = $('placeCard');  // floats over the bottom of the field while placing, so the layout never jumps   // centred pop-up: shop, pet upgrades, pest and wave info

const ui = { mode: 'shop', placing: null, ghost: null, sel: null, selPest: null, speed: 1, paused: false, auto: false, panelKey: '' };
const medals = JSON.parse(localStorage.getItem('pd-medals') || '{}');
// Debug mode: endless Treats so every pet and upgrade can be bought. Toggle with ` or open with ?debug.
const DEBUG_TREATS = 99999;
const debug = { on: new URLSearchParams(location.search).has('debug') || localStorage.getItem('pd-debug') === '1' };
function setDebug(on) {
  debug.on = on;
  localStorage.setItem('pd-debug', on ? '1' : '0');
  toast(on ? 'Debug mode on' : 'Debug mode off', on ? 'Endless Treats, no medals' : '');
}
const progress = (lvl, label) => window.reportProgress?.(lvl, label); // defined in index.html

// ---------- layout ----------
let dpr = 1;
function fit() {
  const wrap = $('fieldWrap').getBoundingClientRect();
  const scale = Math.min(wrap.width / FIELD_W, wrap.height / FIELD_H);
  const w = Math.floor(FIELD_W * scale), h = Math.floor(FIELD_H * scale);
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  ctx.setTransform(canvas.width / FIELD_W, 0, 0, canvas.height / FIELD_H, 0, 0);
}
new ResizeObserver(fit).observe($('fieldWrap'));

// ---------- helpers ----------
const portrait = (id) => `assets/pet-${id}.png`;
const MISSING = { roach: 'beetle', termite: 'ant', ratkingprime: 'ratking', komodo: 'iguana', hivequeen: 'wasp' }; // stand-ins until generated
const pestPortrait = (id) => `assets/pest-${MISSING[id] || id}.png`;
const pestPortraitFinal = (id) => (BOSSES[id] ? `assets/boss-${{ ratkingprime: 'ratking-prime', komodo: 'komodo', hivequeen: 'hivequeen' }[id]}.png` : `assets/pest-${id}.png`);
const icon = (t, s = 22) => `<img src="${traitIconURL(t)}" width="${s}" height="${s}" alt="${TRAITS[t].name}" title="${TRAITS[t].name}">`;
const pct = (v) => Math.round(v * 100) + '%';

function toast(msg, sub = '') {
  const el = document.createElement('div');
  el.className = 'toastMsg';
  el.innerHTML = msg + (sub ? `<small>${sub}</small>` : '');
  $('toast').replaceChildren(el);
}

// ---------- panel ----------
function nextWave() { return S.waves?.[S.wave]; }
function waveLabel(w) {
  if (!w) return 'All waves cleared';
  const newcomer = Object.entries(PESTS).find(([, p]) => p.intro === w.n);
  if (w.kind === 'boss') return 'Boss wave!';
  if (newcomer) return 'New pest: ' + newcomer[1].name;
  return { check: 'Check wave: everything at once', rush: 'Rush wave', swarm: 'Swarm wave', tank: 'Tank wave' }[w.kind] + (w.breather ? ' (breather)' : '');
}

// Wave details sit in the top HUD; Start / Auto / Pets float over the field as round buttons.
function updateDock() {
  const w = nextWave();
  const inWave = S.phase === 'wave';
  $('hudTele').innerHTML = w ? `<span class="lbl">${waveLabel(w)}</span>${w.traits.map((t) => icon(t, 20)).join('')}` : '<span class="lbl">Final wave</span>';
  const st = $('btnStart');
  st.disabled = inWave || !w;
  st.textContent = inWave ? '…' : '▶';
  $('fab').querySelector('[data-act="auto"]').checked = ui.auto;
}

function shopHTML() {
  return `<div class="head"><div class="grow"><h3>Pets</h3><div class="role">Pick a pet, then place it on the lawn. Drag a card onto the lawn to place it in one go.</div></div>
    <button class="btn small ghost" data-act="close">✕</button></div>
    <div class="shop">${PETS.map((p, i) => `<button class="card ${p.kind}" data-act="buy" data-id="${p.id}" data-cost="${p.cost}">
      <span class="key">${(i + 1) % 10}</span><img src="${portrait(p.id)}" alt=""><div class="nm">${p.name}</div><div class="cost">${p.cost}</div></button>`).join('')}</div>`;
}

function ghostPreview() {
  const g = ui.ghost;
  if (!g || g.x == null) return { lines: ['Drag or point on the lawn to choose a spot. Pets within the dashed circle count as neighbours.'], links: null };
  const list = S.pets.map((p) => ({ uid: p.uid, id: p.id, x: p.x, y: p.y, tiers: p.tiers, caps: p.caps }));
  const ghost = { id: g.id, x: g.x, y: g.y, tiers: [0, 0, 0], caps: new Set() };
  list.push(ghost);
  const links = synergy(list);
  const s = ghost.syn;
  const lines = [];
  if (!g.ok) lines.push(`<b style="color:#c0392b">Can't place here: ${g.why}.</b>`);
  if (PET[g.id].kind === 'dog') {
    if (s.pack) lines.push(`🐾 <b>Pack ×${s.pack}</b>: +${pct(s.rate)} attack speed, +${pct(s.range)} range`);
    else lines.push('🐾 No packmates. Place next to dogs for the Pack Bonus.');
    if (s.alpha) lines.push('👑 <b>Alpha</b>: ability charges 25% faster');
  } else {
    if (s.lone) lines.push('⭐ <b>Lone Hunter</b>: +15% crit');
    if (s.terr) lines.push(`😾 <b>Territorial</b>: −${pct(s.terr)} damage`);
  }
  for (const c of s.combos) lines.push(`💘 <b>Odd Couple: ${c.name}</b>: ${c.desc}`);
  const newlyHissy = list.filter((q) => q !== ghost && PET[q.id].kind === 'cat' && q.syn.terr > (S.pets.find((p) => p.uid === q.uid)?.syn.terr || 0));
  if (newlyHissy.length) lines.push(`😾 ${newlyHissy.length} neighbouring cat${newlyHissy.length > 1 ? 's' : ''} would turn Territorial`);
  g.rangeBonus = s.range;
  return { lines, links };
}

function placeHTML() {
  const d = PET[ui.placing];
  const pv = ghostPreview();
  ui.ghostLinks = pv.links;
  const combos = COMBOS.filter((c) => c[d.kind] === d.id).map((c) => `${PET[d.kind === 'cat' ? c.dog : c.cat].name}`);
  return `<div class="head"><img src="${portrait(d.id)}" alt=""><div class="grow"><h3>${d.name}</h3><div class="role">${d.kind === 'cat' ? 'Cat' : 'Dog'} · ${d.role}</div>
    <div class="statrow"><span>⚔ ${d.dmg}</span><span>⏱ ${d.rate}/s</span><span>◎ ${d.range}</span><span>🦴 ${d.cost}</span></div></div></div>
    <div class="info">Odd Couple partner: <b>${combos.join(', ')}</b></div>
    <div class="preview">${pv.lines.map((l) => `<div>${l}</div>`).join('')}</div>
    <div class="foot"><button class="btn ghost" data-act="cancel">Cancel</button><button class="btn go" data-act="confirm" ${ui.ghost?.ok ? '' : 'disabled'}>Place here</button></div>`;
}

function petHTML(p) {
  const d = p.def, s = p.stat, syn = p.syn;
  const tags = [];
  if (d.kind === 'dog') tags.push(syn.pack ? `<span class="tag2 good">🐾 Pack ×${syn.pack}${syn.packMul > 1 ? ' (Leader ×2)' : ''}: +${pct(syn.rate)} speed, +${pct(syn.range)} range</span>` : '<span class="tag2 dim">🐾 No pack</span>');
  if (syn.alpha) tags.push('<span class="tag2 good">👑 Alpha</span>');
  if (syn.lone) tags.push('<span class="tag2 good">⭐ Lone Hunter +15% crit</span>');
  if (syn.terr) tags.push(`<span class="tag2 bad">😾 Territorial −${pct(syn.terr)}</span>`);
  for (const c of syn.combos) tags.push(`<span class="tag2 combo" title="${c.desc}">💘 ${c.name}</span>`);
  if (syn.discount) tags.push('<span class="tag2 good">Good Boy −10% upgrades</span>');
  if (syn.auraImmune) tags.push('<span class="tag2 good">Stubborn aura</span>');
  const modes = d.noTarget ? '' : `<div class="seg"><span class="lab">Target</span>${['first', 'last', 'strong', 'close', 'trait'].map((m) => `<button data-act="mode" data-m="${m}" class="${p.mode === m ? 'on' : ''}">${m === 'trait' ? TRAITS[p.trait].name : m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div>`;
  const paths = d.paths.map((path, i) => {
    const t = p.tiers[i];
    const u = upgradeState(p, i);
    const pips = [0, 1, 2, 3, 4].map((k) => `<i style="${k < t ? 'background:' + PATH_COLORS[i] : ''}"></i>`).join('');
    let nx, btn;
    if (t >= 5) { nx = `<b>${path.name} ✓</b>${path.capDesc}`; btn = '<div class="why">Maxed</div>'; }
    else {
      const tierName = t + 1 === 5 ? path.name : path.names[t];
      const desc = t + 1 === 5 ? path.capDesc : fxText(path.steps[t]);
      nx = `<b>${tierName}</b>${desc}`;
      btn = u.why && !u.cost ? `<div class="why">${u.why}</div>` : `<button class="btn ${t + 1 === 5 ? 'go' : ''}" data-act="up" data-i="${i}" data-cost="${u.cost}">🦴 ${u.cost}</button>`;
    }
    return `<div class="path" style="border-color:${t ? PATH_COLORS[i] : 'var(--ink)'}"><h4>${path.name}</h4><div class="pips">${pips}</div><div class="nx">${nx}</div>
      ${t < 5 ? `<div class="cap">T5: ${path.capDesc}</div>` : ''}${btn}</div>`;
  }).join('');
  const a = activeCap(p);
  const refund = Math.floor(p.spent * S.sellRate);
  return `<div class="head"><img src="${portrait(d.id)}" alt=""><div class="grow"><h3>${d.name}</h3><div class="role">${d.role} · ${p.kills || 0} kills</div>
      <div class="statrow"><span>⚔ ${s.dmg.toFixed(1)}</span><span>⏱ ${s.rate.toFixed(2)}/s</span><span>◎ ${s.range > 50 ? '∞' : (s.rangePx / TILE).toFixed(1)}</span>${s.crit ? `<span>✦ ${pct(Math.min(1, s.crit))}</span>` : ''}${s.bonus ? `<span>🦴 +${s.bonus}/wave</span>` : ''}</div></div>
      <button class="btn small ghost" data-act="close">✕</button></div>
    <div class="tags">${tags.join('')}</div>${modes}
    <div class="paths">${paths}</div>
    <div class="foot">${a ? `<button class="btn go" data-act="ability" ${p.charge >= 1 ? '' : 'disabled'}>${a === 'blackmoon' ? 'Black Moon' : 'Nose for Trouble'} ${p.charge >= 1 ? '' : Math.floor(p.charge * 100) + '%'}</button>` : ''}
      <button class="btn danger" data-act="sell">Sell +${refund}</button></div>`;
}

function pestHTML(e) {
  const d = e.def;
  const tr = [...e.traits].map((t) => `<span class="tag2">${icon(t, 14)} ${TRAITS[t].name}</span>`).join('');
  return `<div class="head"><img src="${pestPortrait(e.decoy ? 'skink' : e.id)}" alt=""><div class="grow"><h3>${e.decoy ? 'Skink tail (decoy)' : d.name}</h3><div class="role">${d.family} · ${Math.ceil(e.hp)}/${Math.ceil(e.max)} HP${e.armor ? ' · armor ' + Math.max(0, e.armor - e.shred) : ''}${e.elite ? ' · ' + e.elite : ''}</div></div>
    <button class="btn small ghost" data-act="close">✕</button></div>
    <div class="tags">${tr}</div><div class="info">${d.note}</div>
    <div class="info" style="margin-top:6px">${[...e.traits].map((t) => `<div>${icon(t, 14)} ${TRAITS[t].tip}</div>`).join('')}</div>`;
}

function telePanelHTML() {
  const w = nextWave();
  if (!w) return shopHTML();
  const ids = [...new Set(w.groups.map((g) => g.id))];
  return `<div class="head"><div class="grow"><h3>Wave ${w.n}: ${waveLabel(w)}</h3></div><button class="btn small ghost" data-act="close">✕</button></div>
    <div class="info">${ids.map((id) => { const d = PESTS[id] || BOSSES[id]; const n = w.groups.filter((g) => g.id === id).reduce((a, g) => a + g.count, 0);
      return `<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><img src="${pestPortrait(id)}" width="40" height="40" style="object-fit:contain"><b>${n}× ${d.name}</b> ${d.traits.map((t) => icon(t, 16)).join('')}<span style="opacity:.7">${d.note}</span></div>`; }).join('')}</div>`;
}

function renderPanel(force) {
  let key = ui.mode;
  if (ui.mode === 'pet') key += ui.sel.uid + ui.sel.tiers.join('') + ui.sel.mode + ui.sel.trait + JSON.stringify(ui.sel.syn.combos.map((c) => c.name)) + ui.sel.syn.pack + ui.sel.syn.terr + !!activeCap(ui.sel);
  if (ui.mode === 'place') key += ui.placing + (ui.ghost?.x != null ? Math.round(ui.ghost.x / 8) + ',' + Math.round(ui.ghost.y / 8) : '');
  if (ui.mode === 'pest') key += ui.selPest.uid + Math.ceil(ui.selPest.hp / ui.selPest.max * 20);
  key += S.phase + S.wave + ui.auto;
  if (!force && key === ui.panelKey) return refreshPanel();
  ui.panelKey = key;
  updateDock();
  placeCard.hidden = ui.mode !== 'place';
  $('fab').hidden = ui.mode === 'place';   // the place card takes the bottom of the field
  placeCard.innerHTML = ui.mode === 'place' ? placeHTML() : '';
  const body = ui.mode === 'pet' ? petHTML(ui.sel) : ui.mode === 'pest' ? pestHTML(ui.selPest) : ui.mode === 'tele' ? telePanelHTML() : ui.mode === 'buy' ? shopHTML() : '';
  modal.hidden = !body;
  modalBody.innerHTML = body;
  refreshPanel();
}
function refreshPanel() {
  modalBody.querySelectorAll('[data-cost]').forEach((el) => {
    const poor = S.treats < +el.dataset.cost;
    if (el.classList.contains('card')) { el.classList.toggle('poor', poor); el.classList.toggle('on', ui.placing === el.dataset.id); }
    else el.disabled = poor;
  });
  const ab = modalBody.querySelector('[data-act="ability"]');
  if (ab && ui.sel) { ab.disabled = ui.sel.charge < 1; }
  const sellBtn = modalBody.querySelector('[data-act="sell"]');
  if (sellBtn && ui.sel) sellBtn.textContent = 'Sell +' + Math.floor(ui.sel.spent * S.sellRate);
}

function setMode(mode) {
  ui.mode = mode;
  if (mode !== 'place') { ui.placing = null; ui.ghost = null; ui.ghostLinks = null; }
  if (mode !== 'pet') ui.sel = null;
  if (mode !== 'pest') ui.selPest = null;
  renderPanel(true);
}

function beginPlace(id) {
  if (S.phase === 'won' || S.phase === 'lost') return;
  if (S.treats < PET[id].cost) { sfx('click'); return; }
  ui.placing = id;
  ui.ghost = { id, x: null, y: null, ok: false, why: '' };
  setMode('place');
}

function onPanelClick(ev) {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  unlockAudio();
  const act = el.dataset.act;
  sfx('click');
  if (act === 'buy') { if (ui.placing !== el.dataset.id) beginPlace(el.dataset.id); }
  else if (act === 'start') { startWave(); renderPanel(true); }
  else if (act === 'auto') { ui.auto = el.checked; }
  else if (act === 'cancel' || act === 'close') setMode('shop');
  else if (act === 'confirm') tryPlace();
  else if (act === 'up') { upgrade(ui.sel, +el.dataset.i); renderPanel(true); }
  else if (act === 'sell') { sell(ui.sel); setMode('shop'); }
  else if (act === 'ability') { useAbility(ui.sel); renderPanel(true); }
  else if (act === 'teleInfo') setMode('tele');
  else if (act === 'openShop') setMode('buy');
  else if (act === 'mode') {
    const m = el.dataset.m;
    if (m === 'trait' && ui.sel.mode === 'trait') {
      const order = ['armored', 'camo', 'flying', 'regen', 'rally', 'swarm', 'burrow', 'split'];
      ui.sel.trait = order[(order.indexOf(ui.sel.trait) + 1) % order.length];
    }
    ui.sel.mode = m;
    renderPanel(true);
  }
}
$('hud').addEventListener('click', onPanelClick);
$('fab').addEventListener('click', onPanelClick);
modalBody.addEventListener('click', onPanelClick);
placeCard.addEventListener('click', onPanelClick);
modal.addEventListener('click', (ev) => { if (ev.target === modal) setMode('shop'); });   // tap outside closes

function tryPlace() {
  const g = ui.ghost;
  if (!g || g.x == null || placeBlock(g.x, g.y)) return;
  const p = placePet(g.id, g.x, g.y);
  if (p) setMode('shop');
}

// ---------- canvas input ----------
function toField(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * FIELD_W, y: ((ev.clientY - r.top) / r.height) * FIELD_H };
}
// Touch drags keep the pet just above the finger so it stays visible.
const TOUCH_LIFT = 56;
function moveGhost(ev) {
  const { x, y } = toField(ev);
  const g = ui.ghost;
  g.x = x; g.y = ev.pointerType === 'touch' ? y - TOUCH_LIFT : y;
  g.why = placeBlock(g.x, g.y);
  g.ok = !g.why;
  renderPanel();
}
let dragging = false;
canvas.addEventListener('pointermove', (ev) => {
  if (ui.mode !== 'place') return;
  if (ev.pointerType === 'touch' && !dragging) return;
  moveGhost(ev);
});
// a finger lifting also fires pointerleave: keep the dropped ghost on touch so it can be confirmed
canvas.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch' && ui.mode === 'place' && ui.ghost && !dragging) { ui.ghost.x = null; renderPanel(); } });
canvas.addEventListener('pointerup', (ev) => {
  if (!dragging) return;
  dragging = false;
  // Touch: drop, then accept. The ghost stays where the finger lifted; drag again to adjust, then tap Place here.
  if (ui.mode === 'place') renderPanel(true);
});
canvas.addEventListener('pointercancel', () => { dragging = false; });

// Drag straight from a shop card onto the lawn (tapping the card still works too).
let cardDrag = null;
const overCanvas = (ev) => { const r = canvas.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
modalBody.addEventListener('pointerdown', (ev) => {
  const card = ev.target.closest('.card');
  if (!card) return;
  unlockAudio();
  beginPlace(card.dataset.id);
  if (ui.mode === 'place') { cardDrag = { id: card.dataset.id }; card.releasePointerCapture?.(ev.pointerId); }
});
window.addEventListener('pointermove', (ev) => {
  if (!cardDrag || ui.mode !== 'place') return;
  if (overCanvas(ev)) moveGhost(ev);
});
window.addEventListener('pointerup', (ev) => {
  if (!cardDrag) return;
  cardDrag = null;
  if (ui.mode === 'place' && overCanvas(ev)) { moveGhost(ev); if (ev.pointerType !== 'touch') tryPlace(); }
});
window.addEventListener('pointercancel', () => { cardDrag = null; });
canvas.addEventListener('pointerdown', (ev) => {
  unlockAudio();
  const { x, y } = toField(ev);
  if (ui.mode === 'place') {
    if (ev.pointerType === 'touch') { dragging = true; try { canvas.setPointerCapture(ev.pointerId); } catch { /* synthetic or lost pointer */ } moveGhost(ev); return; }
    moveGhost(ev);
    return tryPlace();
  }
  const p = petAt(x, y);
  if (p) { ui.mode = 'pet'; ui.sel = p; ui.selPest = null; renderPanel(true); sfx('click'); return; }
  const e = S.pests.filter((e) => Math.hypot(e.x - x, e.y - 12 - y) < Math.max(26, e.def.size * 0.5)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (e) { ui.mode = 'pest'; ui.selPest = e; ui.sel = null; renderPanel(true); return; }
  if (ui.mode !== 'shop') setMode('shop');
});

// ---------- keyboard ----------
window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (k === '`') { setDebug(!debug.on); return; }
  if (!$('menu').hidden) return;
  if (k === ' ') { ev.preventDefault(); if (S.phase === 'build') { startWave(); renderPanel(true); } else togglePause(); }
  else if (k === 'Escape') setMode('shop');
  else if (k === 'b' || k === 'B') setMode(ui.mode === 'buy' ? 'shop' : 'buy');
  else if (k === 'p' || k === 'P') togglePause();
  else if (/^[0-9]$/.test(k)) beginPlace(PETS[(+k + 9) % 10].id);
  else if (k === 'f' || k === 'F') cycleSpeed();
});

// ---------- HUD ----------
function cycleSpeed() { ui.speed = ui.speed === 1 ? 2 : ui.speed === 2 ? 3 : 1; $('btnSpeed').textContent = ui.speed + '×'; }
function togglePause() { ui.paused = !ui.paused; $('btnPause').textContent = ui.paused ? '▶' : '❚❚'; }
$('btnSpeed').onclick = () => { unlockAudio(); cycleSpeed(); };
$('btnPause').onclick = () => { unlockAudio(); togglePause(); };
$('btnMute').onclick = () => { setMuted(!audio.muted); $('btnMute').textContent = audio.muted ? '🔇' : '🔊'; unlockAudio(); };
$('btnMute').textContent = audio.muted ? '🔇' : '🔊';
$('btnMenu').onclick = () => { ui.paused = true; $('btnPause').textContent = '▶'; showMenu(true); };

let abilKey = '';
function updateHUD() {
  $('hudLives').textContent = Math.max(0, Math.ceil(S.lives));
  if (debug.on && S.treats < DEBUG_TREATS) S.treats = DEBUG_TREATS;
  $('hudTreats').textContent = debug.on ? '∞' : Math.floor(S.treats);
  $('hudWave').textContent = `${S.wave}/${S.waves.length}`;
  const act = S.pets.filter((p) => activeCap(p));
  const key = act.map((p) => p.uid).join(',');
  const box = $('abilities');
  if (key !== abilKey) {
    abilKey = key;
    box.innerHTML = act.map((p) => `<button class="abil" data-uid="${p.uid}" title="${activeCap(p) === 'blackmoon' ? 'Black Moon' : 'Nose for Trouble'}"><img src="${portrait(p.id)}" alt=""><span>${activeCap(p) === 'blackmoon' ? 'Moon' : 'Nose'}</span></button>`).join('');
  }
  box.querySelectorAll('.abil').forEach((b) => {
    const p = S.pets.find((q) => q.uid === +b.dataset.uid);
    if (!p) return;
    b.style.setProperty('--p', Math.floor(p.charge * 100));
    b.classList.toggle('ready', p.charge >= 1);
  });
}
$('abilities').addEventListener('click', (ev) => {
  const b = ev.target.closest('.abil');
  if (!b) return;
  const p = S.pets.find((q) => q.uid === +b.dataset.uid);
  if (p) useAbility(p);
});

// ---------- menu / result ----------
function showMenu(inGame) {
  $('menu').hidden = false;
  $('btnResume').hidden = !inGame || S.phase === 'won' || S.phase === 'lost';
  $('diffs').innerHTML = Object.values(DIFFS).map((d) => {
    const m = medals[d.id];
    return `<button class="btn diff ${d.id === 'easy' ? 'go' : ''}" data-act="play" data-d="${d.id}"><span>${d.name}<small>${d.waves} waves · ${d.lives} lives</small></span><span class="medal">${m === 'perfect' ? '🏆' : m === 'clear' ? '🥇' : '·'}</span></button>`;
  }).join('');
}
$('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('.overlay [data-act]');
  if (!el) return;
  unlockAudio();
  sfx('click');
  const act = el.dataset.act;
  if (act === 'play') start(el.dataset.d);
  else if (act === 'resume') { $('menu').hidden = true; }
  else if (act === 'howto') $('howto').hidden = false;
  else if (act === 'closeHowto') $('howto').hidden = true;
  else if (act === 'retry') { $('result').hidden = true; start(S.diff); }
  else if (act === 'toMenu') { $('result').hidden = true; showMenu(false); }
});
$('traitList').innerHTML = Object.entries(TRAITS).filter(([k]) => k !== 'boss' && k !== 'elite').map(([k, t]) => `<div>${icon(k)}<span><b>${t.name}</b>: ${t.tip}</span></div>`).join('');

function start(diff) {
  newGame(diff);
  $('menu').hidden = true;
  ui.paused = false; $('btnPause').textContent = '❚❚';
  setMode('shop');
  progress(1, `${DIFFS[diff].name}: wave 1`);
  toast('Defend the bowl!', `${DIFFS[diff].name} · ${DIFFS[diff].waves} waves`);
}

function handleEvents() {
  while (S.events.length) {
    const ev = S.events.shift();
    if (ev.type === 'waveStart') {
      const w = S.waves[ev.n - 1];
      progress(ev.n, `${DIFFS[S.diff].name}: wave ${ev.n}`);
      toast('Wave ' + ev.n, waveLabel(w));
    } else if (ev.type === 'waveEnd') {
      if (S.phase === 'build') {
        toast('Wave cleared!', `+${ev.bonus} Treats`);
        if (ui.auto) setTimeout(() => { if (S.phase === 'build' && ui.auto) { startWave(); renderPanel(true); } }, 1200);
      }
      renderPanel(true);
    } else if (ev.type === 'won' || ev.type === 'lost') {
      const won = ev.type === 'won';
      if (won && !debug.on) {
        const m = S.livesLost === 0 ? 'perfect' : 'clear';
        if (medals[S.diff] !== 'perfect') medals[S.diff] = m;
        localStorage.setItem('pd-medals', JSON.stringify(medals));
      }
      progress(S.wave, won ? `${DIFFS[S.diff].name}: won` : `${DIFFS[S.diff].name}: lost on wave ${S.wave}`);
      $('resTitle').textContent = won ? (S.livesLost === 0 ? '🏆 Perfect defense!' : '🥇 Bowl defended!') : '😿 The pests got the bowl';
      $('resText').textContent = won ? `You cleared all ${S.waves.length} waves on ${DIFFS[S.diff].name} with ${S.kills} pests stopped.` : `You reached wave ${S.wave} of ${S.waves.length}, with ${S.kills} pests stopped.`;
      $('result').hidden = false;
    }
  }
}

// ---------- loop ----------
let last = performance.now(), acc = 0, panelT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (S.phase !== 'menu') {
    if (!ui.paused && $('menu').hidden) {
      acc += dt * ui.speed;
      let n = 0;
      while (acc >= 1 / 60 && n < 12) { update(1 / 60); acc -= 1 / 60; n++; }
      if (n === 12) acc = 0;
    }
    if (ui.sel && !S.pets.includes(ui.sel)) setMode('shop');
    if (ui.selPest && (ui.selPest.hp <= 0 || !S.pests.includes(ui.selPest))) setMode('shop');
    handleEvents();
    panelT += dt;
    if (panelT > 0.2) { panelT = 0; renderPanel(); }
    updateHUD();
    ctx.save();
    render(ctx, { sel: ui.sel, ghost: ui.mode === 'place' ? ui.ghost : null, ghostLinks: ui.mode === 'place' && ui.ghost?.x != null ? ui.ghostLinks : null });
    ctx.restore();
    if (ui.selPest && ui.selPest.hp > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(ui.selPest.x, ui.selPest.y - 14, ui.selPest.def.size * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  }
  requestAnimationFrame(frame);
}

// ---------- boot ----------
loadImages(PETS.map((p) => p.id), [...Object.keys(PESTS), ...Object.keys(BOSSES)]).then(() => {
  fit();
  showMenu(false);
  requestAnimationFrame(frame);
});
window.PD = { S, ui, placePet, startWave, upgrade };
export { ui, ACTIVE_CD, upgradeCost };
