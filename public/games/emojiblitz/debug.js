function preferences() {
  return {
    hud: { ...S.hud },
    mute: !!S.mute,
    musicOff: !!S.musicOff,
    vibrationOff: !!S.vibrationOff,
    effectsOff: !!S.effectsOff,
  };
}
function saveTools() {
  return (
    '<div class="save-tools">' +
    btn(
      '<b>Gameplay debug button · ' +
        (S.hideDebug ? 'Off' : 'On') +
        '</b><small>Tap DBG during combat or press F2. Normal progress still saves.</small>',
      () => {
        S.hideDebug = !S.hideDebug;
        debugToggle.hidden = S.hideDebug;
        refresh();
      },
      false,
      '',
      'debug-tools',
    ) +
    btn(
      '<b>Reset progress</b><small>Start over on this device</small>',
      resetPanel,
      false,
      'reset-action',
      'reset-progress',
    ) +
    '</div>'
  );
}
function resetPanel() {
  dialogPanel(
    'Reset progress?',
    (close) =>
      '<div class="fact">' +
      fmt(S.coins) +
      ' coins · ' +
      stars() +
      ' stars · ' +
      fmt(S.runs) +
      ' runs</div>' +
      '<p>This permanently erases Emoji Blitz progress in this browser, including heroes, Pals, skills, Town upgrades, rewards and records. Your settings stay the same.</p>' +
      '<label class="reset-check"><input type="checkbox" id="reset-check">I understand this cannot be undone.</label>' +
      '<small id="reset-error" role="alert"></small>' +
      btn('Cancel', close, false, 'replace', 'cancel-reset') +
      btn('Erase progress and restart', resetProgress, true, 'replace reset-action', 'erase-progress'),
  );
  $('#reset-check').onchange = (e) => ($('#erase-progress').disabled = !e.target.checked);
}
function resetProgress() {
  if (resetting || !$('#reset-check')?.checked) return;
  const fresh = createSave({ ...preferences(), hideDebug: !!S.hideDebug, resetId: Date.now() });
  // Replace this game's one entry atomically. A failed write leaves the save intact.
  try {
    localStorage.setItem(KEY, JSON.stringify(fresh));
  } catch {
    $('#reset-error').textContent = 'Could not reset progress. Browser storage is unavailable.';
    return;
  }
  resetting = true;
  S = fresh;
  location.reload();
}
const debugDock = $('#live-debug'),
  debugToggle = $('#debug-toggle');
let debugLast = 0;
function resetDebug() {
  debugDock.hidden = true;
  debugToggle.textContent = 'DBG';
  debugToggle.hidden = !!S.hideDebug;
  debugToggle.setAttribute('aria-expanded', 'false');
  debugDock.innerHTML = '';
}
function toggleDebug(open = debugDock.hidden) {
  if (mode !== 'play' && (open || mode !== 'paused')) return;
  debugDock.hidden = !open;
  debugToggle.hidden = !open && !!S.hideDebug;
  debugToggle.textContent = open ? 'Close' : 'DBG';
  debugToggle.setAttribute('aria-expanded', String(open));
  if (!open) {
    run.frozen = false;
    return;
  }
  if (!debugDock.children.length) buildDebug();
  refreshDebug();
}
debugToggle.onclick = () => toggleDebug();
addEventListener('keydown', (e) => {
  if (e.key === 'F2' && !e.repeat && mode === 'play') {
    e.preventDefault();
    toggleDebug();
  }
});
function buildDebug() {
  const control = (id, label) => '<button type="button" id="debug-' + id + '">' + label + '</button>';
  const options = (items) =>
    items.map((item, i) => '<option value="' + i + '">' + item + '</option>').join('');
  debugDock.innerHTML =
    '<header><button id="debug-stats" class="debug-summary" aria-label="Show run statistics"><span id="debug-readout"></span><small id="debug-msg" role="status"></small></button>' +
    control('step', 'Step') +
    control('freeze', 'Freeze') +
    '</header>' +
    '<div class="debug-tabs" role="group" aria-label="Debug categories">' +
    ['Run', 'Spawn', 'Build', 'Tools']
      .map((v, i) => '<button data-tab="' + i + '">' + v + '</button>')
      .join('') +
    '</div>' +
    '<section class="debug-grid">' +
    control('god', 'God mode') +
    control('speed', 'Speed 1×') +
    control('heal', 'Heal hero') +
    control('level', 'Level up') +
    control('shield', '+1 shield') +
    control('coins', '+100 coins') +
    '</section>' +
    '<section hidden class="debug-grid"><select aria-label="Enemy" id="debug-enemy">' +
    options(enemies.map((e) => e[0] + ' ' + e[1])) +
    '</select>' +
    control('one', 'Spawn one') +
    control('pack', 'Spawn 10') +
    control('elite', 'Spawn elite') +
    control('boss', 'Spawn boss') +
    '</section>' +
    '<section hidden class="debug-grid"><div class="debug-pair"><select aria-label="Weapon" id="debug-weapon">' +
    options(weapons.map((w) => w[0] + ' ' + w[1])) +
    '</select>' +
    control('add', 'Equip') +
    '</div>' +
    control('max', 'Level 5') +
    control('evolve', 'Evolve') +
    control('max-all', 'Max weapons') +
    control('remove', 'Remove') +
    '</section>' +
    '<section hidden class="debug-grid"><div class="debug-pair"><select aria-label="Power-up" id="debug-power">' +
    options(powers.map((p) => p[0] + ' ' + p[1])) +
    '</select>' +
    control('give', 'Activate') +
    '</div>' +
    control('clear', 'Clear mobs') +
    control('repair', 'Repair keep') +
    control('reroll', '+5 rerolls') +
    control('restart', 'Restart?') +
    '</section>';
  $('#debug-weapon').value = Object.keys(P.guns)[0];
  const tabs = [...debugDock.querySelectorAll('[data-tab]')];
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tabs.forEach((el, k) => el.setAttribute('aria-pressed', String(i === k)));
        debugDock.querySelectorAll('section').forEach((el, k) => (el.hidden = i !== k));
        debugDock.querySelectorAll('section')[i].scrollTop = 0;
        $('#debug-msg').textContent = '';
      }),
  );
  tabs[0].click();
}
function refreshDebug(ts = 0) {
  if (ts && ts - debugLast < 150) return;
  debugLast = ts;
  const set = (id, text) => {
    const el = $('#debug-' + id);
    if (el.textContent !== text) el.textContent = text;
  };
  set('readout', Math.ceil(P.hp) + '/' + P.max + ' HP · ' + E.length + ' foes · ' + B.length + ' shots');
  set('god', run.invincible ? 'God mode · On' : 'God mode · Off');
  set('freeze', run.frozen ? 'Resume' : 'Freeze');
  set('speed', 'Speed · ' + (run.speed || 1) + '×');
  $('#debug-god').setAttribute('aria-pressed', String(!!run.invincible));
  $('#debug-freeze').setAttribute('aria-pressed', String(!!run.frozen));
  $('#debug-step').hidden = !run.frozen;
  $('#debug-boss').disabled = !!run.boss || !!run.winAt;
  $('#debug-repair').disabled = !run.def;
  $('#debug-one').disabled = $('#debug-pack').disabled = $('#debug-elite').disabled = E.length >= 90;
}
debugDock.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled || mode !== 'play') return;
  const id = b.id.slice(6);
  if (id !== 'restart') $('#debug-restart').textContent = 'Restart?';
  if (!id) return;
  const gun = +$('#debug-weapon').value,
    enemy = +$('#debug-enemy').value;
  let message = '';
  switch (id) {
    case 'close':
      return toggleDebug(false);
    case 'god':
      run.invincible = !run.invincible;
      break;
    case 'freeze':
      run.frozen = !run.frozen;
      jid = null;
      break;
    case 'step':
      if (run.frozen) update(1 / 30);
      break;
    case 'speed':
      run.speed = run.speed === 2 ? 0.5 : run.speed === 0.5 ? undefined : 2;
      break;
    case 'heal':
      P.hp = P.max;
      run.woundedUntil = 0;
      break;
    case 'shield':
      P.shield++;
      message = P.shield + ' shield charges';
      break;
    case 'coins':
      run.coins += 100;
      message = '100 coins added to run earnings';
      break;
    case 'repair':
      run.castle = run.keep;
      break;
    case 'level':
      if (!run.winAt) {
        P.xp = Math.max(P.xp, P.need);
        choose();
      }
      return;
    case 'stats':
      message =
        'Lv ' +
        P.lvl +
        ' · ' +
        run.kills +
        ' kills · ' +
        P.lives +
        ' lives · ' +
        P.shield +
        ' shields · ' +
        run.hazards.length +
        ' hazards';
      break;
    case 'clear':
      E = E.filter((e) => e.boss);
      B = B.filter((b) => !b.hostile);
      run.hazards = [];
      message = 'Cleared without kill rewards';
      break;
    case 'restart':
      if (b.textContent === 'Confirm') return start();
      b.textContent = 'Confirm';
      message = 'Tap Confirm to restart and lose unbanked coins';
      break;
    case 'one':
    case 'pack':
    case 'elite': {
      const count = id === 'pack' ? 10 : 1;
      for (let i = 0; i < count; i++)
        spawn(enemy, offset(P, (tau * i) / count, 130), id === 'elite' ? 2 : -1);
      message = 'Spawned ' + enemies[enemy][1];
      break;
    }
    case 'boss':
      if (!run.boss && !run.winAt) spawn(run.w, offset(P, Math.PI, 145), -1, true);
      break;
    case 'give':
      collect({ kind: 'power', id: +$('#debug-power').value });
      break;
    case 'reroll':
      run.reroll += 5;
      message = run.reroll + ' rerolls';
      break;
    case 'max-all':
      for (const k in P.guns) P.guns[k] = Math.max(5, P.guns[k]);
      message = 'All equipped weapons at level 5 or higher';
      break;
    case 'remove':
      if (!P.guns[gun] || Object.keys(P.guns).length <= 1) message = 'Keep at least one weapon equipped';
      else {
        delete P.guns[gun];
        delete P.cd[gun];
        message = 'Weapon removed';
      }
      break;
    case 'add':
    case 'max':
    case 'evolve':
      if (!P.guns[gun] && Object.keys(P.guns).length >= 4) {
        message = 'Remove a weapon first · 4 slots';
        break;
      }
      P.guns[gun] = Math.max(P.guns[gun] || 0, id === 'add' ? 1 : id === 'max' ? 5 : 6);
      message = weapons[gun][1] + ' · ' + (P.guns[gun] === 6 ? 'Evolved' : 'Lv ' + P.guns[gun]);
      break;
  }
  const status = $('#debug-msg');
  clearTimeout(status.timer);
  status.textContent = message;
  if (message) status.timer = setTimeout(() => (status.textContent = ''), 3500);
  if (mode === 'play') refreshDebug();
};
