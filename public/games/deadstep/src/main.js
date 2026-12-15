import { DungeonAudio } from './audio.js';
import { CHAPTERS, DIRECTIONS, EXCHANGES, GEM_REROLL_COST, UPGRADES, chapterFor, chapterUnlocked, latestChapter } from './config.js?v=4';
import { DungeonRun } from './game.js?v=4';
import { bindMovement } from './input.js';
import { ProfileStore, SAVE_KEY } from './save.js?v=4';
import { AdService } from './services/ad-service.js';
import { IAPService } from './services/iap-service.js';
import { renderChapters, renderDialog, renderGame, renderMenu, renderResults, renderSettings, renderShop, renderTalents } from './ui.js?v=4';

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
  document.body.dataset.screen = screen;
  if (screen === 'game') {
    app.innerHTML = !animating && ['victory', 'defeat'].includes(run.status)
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
  } else if (screen === 'settings') {
    app.innerHTML = renderSettings(profile, debugSettings, busy);
  } else {
    app.innerHTML = renderMenu(profile);
  }

  const modal = visibleDialog();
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
  runClaim = null;
  navigate('game');
  if (!pending) recordRoom();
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
}

function move(direction) {
  if (!canMove()) return;
  if (!run.step(direction)) {
    const board = document.querySelector('#swipe-board');
    board?.animate([{ opacity: 1 }, { opacity: 0.86 }, { opacity: 1 }], { duration: 140 });
    return;
  }
  const events = run.events;
  if (events.some(event => event.type === 'room')) {
    recordRoom();
    audio.play('room');
  } else if (events.some(event => ['blast', 'slam'].includes(event.type))) audio.play('blast');
  else if (events.some(event => event.target === 'player')) audio.play('hurt');
  else if (events.some(event => event.type === 'damage')) audio.play('hit');
  else audio.play('step');

  animating = true;
  render(true);
  const delay = run.status === 'playing' ? 140 : 280;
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

const actions = {
  play, pause,
  menu: () => navigate('menu'),
  chapters: () => navigate('chapters'),
  talents: () => navigate('talents'),
  shop: () => navigate('shop'),
  settings: () => navigate('settings'),
  move: id => move(DIRECTIONS[Number(id)]),
  resume: () => { dialog = null; render(); },
  runDebug: () => {
    if (dialog?.type !== 'pause') return;
    dialog = { type: 'runDebug', skill: Object.keys(UPGRADES)[0] };
    render();
  },
  closeRunDebug: () => { dialog = { type: 'pause' }; render(false, '[data-action="runDebug"]'); },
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
  setting: id => transact(() => store.toggleSetting(id, id === 'debug' && debugFromUrl)),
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

document.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (!target || target.disabled || busy) return;
  audio.unlock();
  actions[target.dataset.action]?.(target.dataset.id);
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
  if (!debugEnabled()) return;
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
  if (screen !== 'game' && !dialog && !busy) render();
});

window.addEventListener('focus', () => {
  if (screen === 'shop' && !dialog && !busy) render();
});

bindMovement({ enabled: canMove, move, pause });
render();
