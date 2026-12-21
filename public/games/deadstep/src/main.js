import { DungeonAudio } from './audio.js?v=8';
import { CHAPTERS, DIRECTIONS, EXCHANGES, GEM_REROLL_COST, UPGRADES, chapterFor, chapterUnlocked, latestChapter } from './config.js?v=8';
import { DungeonRun } from './game.js?v=9';
import { bindMovement } from './input.js';
import { ProfileStore, SAVE_KEY } from './save.js?v=8';
import { AdService } from './services/ad-service.js';
import { IAPService } from './services/iap-service.js';
import { renderBestiary, renderChapters, renderDialog, renderGame, renderMenu, renderResults, renderSettings, renderShop, renderTalents } from './ui.js?v=9';

const app = document.querySelector('#app');
const overlay = document.querySelector('#overlay');
const notice = document.querySelector('#notice');
const debugFromUrl = new URLSearchParams(location.search).get('dev') === '1';
const simulation = { ad: 'completed', purchase: 'success' };
const store = new ProfileStore();
const debugEnabled = () => store.profile.settings.debug ?? debugFromUrl;
const ads = new AdService({ outcome: () => debugEnabled() ? simulation.ad : 'completed' });
const iap = new IAPService(store, { outcome: () => debugEnabled() ? simulation.purchase : 'success' });
const audio = new DungeonAudio(() => store.profile.settings);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let run = store.profile.pendingRuns[0] ?? null;
let screen = run ? 'game' : 'menu';
let dialog = null;
let busy = false;
let animating = false;
let runClaim = null;
let noticeTimer = null;
let preview = null;

function visibleDialog() {
  if (dialog) return dialog;
  if (!animating && screen === 'game' && ['levelUp', 'revive'].includes(run.status)) {
    return { type: run.status };
  }
  return null;
}

function render(animate = false, dialogFocus = '') {
  const previousButton = app.contains(document.activeElement) ? document.activeElement.closest('button[data-action]') : null;
  const profile = store.profile;
  const debugSettings = debugEnabled() ? simulation : null;
  if (run?.godMode && !debugSettings) run.godMode = false;
  const results = run && !animating && ['victory', 'defeat'].includes(run.status);
  document.body.dataset.screen = screen;
  document.body.dataset.chapter = run?.chapterId ?? '';
  if (screen === 'game') {
    app.innerHTML = results
      ? renderResults(run, profile, runClaim, busy)
      : renderGame(run, profile, { animate, locked: run.status !== 'playing' });
  } else if (screen === 'shop') {
    const offset = app.querySelector('.sub-body')?.scrollTop ?? 0;
    app.innerHTML = renderShop(store, iap, busy);
    app.querySelector('.sub-body').scrollTop = offset;
  } else if (screen === 'talents') {
    app.innerHTML = renderTalents(profile, busy);
  } else if (screen === 'chapters') {
    app.innerHTML = renderChapters(profile);
  } else if (screen === 'bestiary') {
    app.innerHTML = renderBestiary(profile);
  } else if (screen === 'settings') {
    app.innerHTML = renderSettings(profile, debugSettings, busy);
  } else {
    app.innerHTML = renderMenu(profile, preview ?? latestChapter(profile));
  }

  const modal = visibleDialog();
  const track = !run || results ? 'title' : run.room.type === 'boss' ? 'boss' : run.chapterId;
  audio.sync(track, Boolean(modal || results));
  if (modal) {
    overlay.classList.toggle('full-ad', modal.type === 'ad');
    overlay.innerHTML = renderDialog(modal, store, run, ads.active, busy, debugSettings);
    if (!overlay.open) overlay.showModal();
    else {
      const target = dialogFocus ? overlay.querySelector(dialogFocus) : null;
      (target ?? overlay.querySelector('button:not([disabled])'))?.focus();
    }
    if (modal.type === 'ad') updateAd();
  } else if (overlay.open) {
    overlay.close();
    overlay.innerHTML = '';
  }

  if (previousButton && !modal) {
    const match = [...app.querySelectorAll('button[data-action]')].find(button =>
      button.dataset.action === previousButton.dataset.action && button.dataset.id === previousButton.dataset.id);
    match?.focus({ preventScroll: true });
  }
}

function toast(message) {
  notice.textContent = message;
  notice.classList.add('visible');
  if ('showPopover' in notice && !notice.matches(':popover-open')) notice.showPopover();
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice.classList.remove('visible');
    if (notice.matches(':popover-open')) notice.hidePopover();
  }, 3200);
}

function navigate(next) {
  screen = next;
  dialog = null;
  if (next !== 'game') run = null;
  render();
}

function play(chapterId = latestChapter(store.profile).id) {
  const pending = store.profile.pendingRuns[0];
  const index = CHAPTERS.findIndex(chapter => chapter.id === chapterId);
  if (!pending && (index < 0 || !chapterUnlocked(store.profile, index))) return;
  run = pending ?? new DungeonRun(store.profile.talents, { chapterId });
  preview = null;
  runClaim = null;
  navigate('game');
  if (!pending) {
    recordRoom();
    audio.play('room');
  }
}

function reportProgress(outcome) {
  const chapter = chapterFor(run.chapterId);
  const previousRooms = CHAPTERS.slice(0, CHAPTERS.indexOf(chapter))
    .reduce((total, entry) => total + entry.rooms, 0);
  const room = run.room.number;
  const label = `${chapter.name} · room ${room}${outcome ? ` · ${outcome}` : ''}`;
  window.Playtest?.progress(previousRooms + room, label);
}

function recordRoom() {
  reportProgress();
  const { room, chapterId } = run;
  if (room.number > (store.profile.bestRooms[chapterId] ?? 0)) {
    store.recordRoom(room.number, chapterId).catch(() => toast('Could not save the best room.'));
  }
}

function recordResult() {
  if (!['victory', 'defeat'].includes(run.status)) return;
  reportProgress(run.status === 'victory' ? 'won' : 'game over');
  store.recordResult(run).catch(() => toast('Could not save the run result.'));
}

const canMove = () => screen === 'game' && run.status === 'playing' && !animating && !dialog && !busy;

function finishAnimation() {
  animating = false;
  recordResult();
  if (run.status === 'levelUp') audio.play('level');
  if (run.status === 'victory') audio.play('victory');
  if (run.status === 'revive' || run.status === 'defeat') audio.play('defeat');
  if (run.status !== 'playing') render();
  else {
    // Return to idle poses without replacing the board or cutting off floating numbers.
    for (const actor of app.querySelectorAll('.entity')) {
      actor.classList.remove('moving', 'swing', 'attacking', 'phasing', 'pushed', 'hit');
    }
  }
}

function move(direction) {
  if (!canMove()) return;
  const warnings = new Set(run.room.enemies.map(enemy => enemy.warning));
  if (!run.step(direction)) {
    audio.play('blocked');
    const board = document.querySelector('#swipe-board');
    if (!reducedMotion.matches) board?.animate([{ opacity: 1 }, { opacity: 0.86 }, { opacity: 1 }], { duration: 140 });
    return;
  }
  if (run.events.some(event => event.type === 'room')) recordRoom();
  audio.playTurn(run.events, run.room.enemies.some(enemy => enemy.warning && !warnings.has(enemy.warning)));

  animating = true;
  render(true);
  const combat = run.events.some(event => ['attack', 'fireball', 'smash', 'charge', 'slam', 'mend'].includes(event.type));
  const delay = run.status !== 'playing' ? 350 : combat ? 230 : 155;
  setTimeout(finishAnimation, reducedMotion.matches ? 20 : delay);
}

function pause() {
  if (!canMove()) return;
  dialog = { type: 'pause' };
  render();
}

function updateAd() {
  if (!ads.active) return;
  const remaining = ads.remaining();
  const progress = overlay.querySelector('#ad-progress');
  if (!progress) return;
  progress.value = ads.active.duration - remaining;
  overlay.querySelector('#ad-time').textContent = remaining > 0 ? `${Math.ceil(remaining / 1000)}s remaining` : 'Complete';
  overlay.querySelector('[data-action="finishAd"]').disabled = remaining > 0;
}

async function showAd(placement, label, reward) {
  const interstitial = placement === 'interstitial';
  if (ads.active || (!interstitial && !ads.isRewardedAdAvailable(placement))) return;
  const previous = dialog;
  const result = interstitial ? ads.showInterstitialAd() : ads.showRewardedAd(placement);
  dialog = { type: 'ad', label };
  render();
  const timer = setInterval(updateAd, 65);
  const { status } = await result;
  clearInterval(timer);
  dialog = previous;

  if (status === 'completed' && reward) {
    const granted = await reward();
    if (granted !== false) audio.play('claim');
  }
  render();
  if (status === 'failed') toast('The simulated ad failed. Try again.');
  if (status === 'unavailable') toast('The simulated ad is unavailable.');
}

async function transact(action) {
  if (busy) return false;
  busy = true;
  render();
  try {
    return await action();
  } catch {
    toast('Could not save your progress. Try again.');
    return false;
  } finally {
    busy = false;
    render();
  }
}

async function claimRun(doubleGold) {
  if (runClaim || !run || !['victory', 'defeat'].includes(run.status)) return false;
  const claimed = await transact(async () => {
    const result = await store.claimRun(run, doubleGold);
    if (!result) return false;
    runClaim = result;
    return result;
  });
  if (claimed?.interstitial) await showAd('interstitial', 'Continue to your run results after the countdown.');
  return claimed;
}

async function purchase(canceled) {
  if (dialog?.type !== 'product') return;
  const { product } = dialog;
  dialog = { type: 'purchasePending' };
  const result = await transact(async () => {
    try {
      return await iap.purchase(product.id, { canceled });
    } finally {
      dialog = null;
    }
  });
  if (!result) return;
  if (result.status === 'success') audio.play('claim');
  toast({
    success: 'Purchase successful.',
    canceled: 'Purchase canceled.',
    failed: 'The simulated purchase failed.',
    owned: 'You already own this product.',
    unavailable: 'This product is unavailable.',
  }[result.status]);
}

function cycleChapter(delta) {
  if (screen !== 'menu' || dialog) return;
  const index = CHAPTERS.indexOf(preview ?? latestChapter(store.profile));
  preview = CHAPTERS[(index + Number(delta) + CHAPTERS.length) % CHAPTERS.length];
  render();
}

const actions = {
  play, pause,
  cycle: cycleChapter,
  bestiary: () => navigate('bestiary'),
  menu: () => navigate('menu'),
  chapters: () => navigate('chapters'),
  talents: () => navigate('talents'),
  shop: () => navigate('shop'),
  settings: () => navigate('settings'),
  move: id => move(DIRECTIONS[Number(id)]),
  resume: () => { dialog = null; render(); },
  runDebug: () => {
    if (dialog?.type !== 'pause') return;
    dialog = { type: 'runDebug', skill: Object.keys(UPGRADES)[0], enemy: run.chapter.roster[0] };
    render();
  },
  closeRunDebug: () => { dialog = { type: 'pause' }; render(false, '[data-action="runDebug"]'); },
  debugJump: () => {
    if (dialog?.type !== 'runDebug' || !debugEnabled() || busy) return;
    const [chapterId, number, type] = overlay.querySelector('#debug-room').value.split('/');
    const index = CHAPTERS.findIndex(chapter => chapter.id === chapterId);
    if (chapterId !== run.chapterId && !chapterUnlocked(store.profile, index)) return;
    if (!run.debugJump(chapterId, Number(number), type)) return;
    dialog = null;
    audio.play('room');
    render(true);
  },
  debugSpawn: () => {
    if (dialog?.type !== 'runDebug' || !debugEnabled() || busy) return;
    const enemy = run.debugSpawn(dialog.enemy, dialog.far);
    dialog.spawnMessage = enemy ? `${enemy.name} spawned · Row ${enemy.y + 1}, column ${enemy.x + 1}` : 'No free floor tiles.';
    render(false, '[data-action="debugSpawn"]');
  },
  debugUpgrade: () => {
    if (dialog?.type !== 'runDebug' || !debugEnabled() || !run.debugUpgrade(dialog.skill)) return;
    render(false, '[data-action="debugUpgrade"]:enabled, [data-action="closeRunDebug"]');
  },
  abandon: () => { dialog = { type: 'abandon' }; render(); },
  end: () => {
    if (run.end()) {
      recordResult();
      dialog = null;
      render();
      audio.play('defeat');
    }
  },
  help: () => { dialog = { type: 'help', previous: dialog }; render(); },
  closeHelp: () => { dialog = dialog.previous; render(); },
  close: () => { dialog = null; render(); },
  buyTalent: id => transact(() => store.buyTalent(id)),
  setting: async id => {
    if (id === 'godMode') {
      if (dialog?.type !== 'runDebug' || !debugEnabled()) return;
      run.godMode = !run.godMode;
      render(false, '[data-id="godMode"]');
      return;
    }
    await transact(() => store.toggleSetting(id, id === 'debug' && debugFromUrl));
    if (id === 'sound') audio.play('click');
  },
  claim: async () => { if (await claimRun(false)) audio.play('claim'); },
  claimDouble: () => showAd('double', 'Double the gold earned on this run.', () => claimRun(true)),
  revive: () => showAd('revive', 'Return to the dungeon with half your maximum health.', () => {
    const revived = run.revive();
    if (revived) recordResult();
    return revived;
  }),
  adReroll: () => showAd('reroll', 'Get a new set of upgrade choices.', () => run.reroll()),
  gemReroll: () => transact(async () => {
    if (run.status !== 'levelUp' || run.levelUp.rerolled) return false;
    if (!await store.spendGems(GEM_REROLL_COST)) return false;
    return run.reroll();
  }),
  upgrade: id => {
    if (run.selectUpgrade(id)) {
      render(true);
      if (run.status === 'levelUp') audio.play('level');
    }
  },
  daily: id => {
    if (!store.dailyAvailable(id)) return;
    const gold = id === 'gold';
    return showAd(gold ? 'dailyGold' : 'dailyGems', `Claim your daily ${gold ? '100 gold' : '10 gems'}.`,
      () => transact(() => store.claimDaily(id)));
  },
  finishAd: () => ads.finish(),
  cancelAd: () => ads.finish(true),
  product: id => {
    const product = iap.getProducts().find(item => item.id === id);
    if (product && !iap.isProductOwned(id)) {
      dialog = { type: 'product', product };
      render();
    }
  },
  confirmPurchase: () => purchase(false),
  cancelPurchase: () => purchase(true),
  restore: async () => {
    const restored = await transact(() => iap.restorePurchases());
    if (restored) toast(restored.length ? 'Permanent purchases restored.' : 'No permanent purchases to restore.');
  },
  exchange: id => {
    const offer = EXCHANGES.find(item => item.gems === Number(id));
    if (offer && store.profile.gems >= offer.gems) {
      dialog = { type: 'exchange', offer };
      render();
    }
  },
  confirmExchange: () => transact(async () => {
    const success = await store.exchange(dialog.offer.gems);
    dialog = null;
    if (success) {
      audio.play('claim');
      toast('Gold added to your wallet.');
    } else {
      toast('Insufficient gems.');
    }
    return success;
  }),
};

let drag = null;
app.addEventListener('pointerdown', event => {
  const menu = event.target.closest('.menu-screen');
  if (!menu || !event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  menu.setPointerCapture(event.pointerId);
});
app.addEventListener('lostpointercapture', () => { drag = null; });
// Avoid a fast horizontal fling consuming the next button tap.
app.addEventListener('touchmove', event => {
  if (!drag || !event.cancelable || event.touches.length !== 1) return;
  const touch = event.touches[0];
  if (Math.abs(touch.clientX - drag.x) > Math.abs(touch.clientY - drag.y)) event.preventDefault();
}, { passive: false });
app.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  drag = null;
  if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;
  audio.unlock();
  audio.play('click');
  cycleChapter(dx < 0 ? 1 : -1);
});

document.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  audio.unlock();
  if (!target) {
    audio.sync();
    return;
  }
  if (target.disabled || busy) return;
  if (!['move', 'play'].includes(target.dataset.action) && target.dataset.id !== 'sound') audio.play('click');
  actions[target.dataset.action]?.(target.dataset.id);
});

document.addEventListener('visibilitychange', () => audio.sync());

document.addEventListener('input', event => {
  const slider = event.target;
  if (!slider.matches('input[data-volume]')) return;
  audio.unlock();
  slider.nextElementSibling.value = slider.value + '%';
  audio.mix({ ...store.profile.settings, [slider.dataset.volume]: slider.valueAsNumber });
});

overlay.addEventListener('cancel', event => {
  event.preventDefault();
  if (busy) return;
  if (dialog?.type === 'ad' && ads.active?.placementId !== 'interstitial') actions.cancelAd();
  else if (dialog?.type === 'pause' || dialog?.type === 'abandon') actions.resume();
  else if (dialog?.type === 'runDebug') actions.closeRunDebug();
  else if (dialog?.type === 'help') actions.closeHelp();
  else if (dialog?.type === 'product') actions.cancelPurchase();
  else if (dialog?.type === 'exchange') actions.close();
});

document.addEventListener('change', event => {
  const slider = event.target;
  if (slider.matches('input[data-volume]')) {
    // Keep the focused slider mounted while dragging or using the keyboard.
    store.setVolume(slider.dataset.volume, slider.valueAsNumber).then(() => {
      audio.sync();
      if (slider.dataset.volume === 'soundVolume') audio.play('gold');
    }).catch(() => {
      render();
      toast('Could not save the volume.');
    });
    return;
  }
  if (!debugEnabled()) return;
  if (dialog?.type === 'runDebug') {
    if (event.target.id === 'debug-room') dialog.destination = event.target.value;
    if (event.target.id === 'debug-enemy') dialog.enemy = event.target.value;
    if (event.target.id === 'debug-distance') dialog.far = event.target.value === 'far';
  }
  if (event.target.id === 'debug-skill' && dialog?.type === 'runDebug' && Object.hasOwn(UPGRADES, event.target.value)) {
    dialog.skill = event.target.value;
    render(false, '#debug-skill');
  }
  if (event.target.id === 'test-ad') simulation.ad = event.target.value;
  if (event.target.id === 'test-purchase') simulation.purchase = event.target.value;
});

window.addEventListener('storage', event => {
  if (event.key !== SAVE_KEY && event.key !== null) return;
  store.profile = store.read();
  if (run?.godMode && !debugEnabled()) {
    run.godMode = false;
    if (!animating) render();
  }
  if (screen !== 'game' && !dialog && !busy) render();
  else audio.sync();
});

window.addEventListener('focus', () => {
  if (screen === 'shop' && !dialog && !busy) render();
});

bindMovement({ enabled: canMove, move, pause });
render();
