import { CHAPTERS, EXCHANGES, TALENTS, chapterFor } from './config.js?v=8';

export const SAVE_KEY = 'deadstep.profile';
export const SAVE_VERSION = 2;
export const talentCost = level => Math.round(100 * 1.5 ** level);

export function defaultProfile() {
  return {
    version: SAVE_VERSION,
    gold: 0, gems: 0, talents: {}, selectedCharacter: 'knight',
    completedChapters: [], bestRooms: {}, completedRuns: 0, claimedRunIds: [], pendingRuns: [],
    ads: { goldDate: '', gemsDate: '', interstitialCounter: 0 },
    purchases: { removeAds: false, starterPack: false, processedIds: [], history: [] },
    settings: { music: true, sound: true, musicVolume: 65, soundVolume: 80, shake: true, debug: null, unlockAll: false },
  };
}

const natural = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
const validVolume = value => Number.isInteger(value) && value >= 0 && value <= 100;
const stringList = values => Array.isArray(values) ? [...new Set(values.filter(value => typeof value === 'string'))] : [];
const localDate = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
const dateValue = value => typeof value === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(value) ? value : '';
const purchaseHistory = items => Array.isArray(items) ? items.filter(item => item &&
  typeof item.transactionId === 'string' && typeof item.productId === 'string' &&
  typeof item.status === 'string' && typeof item.date === 'string' && typeof item.granted === 'boolean') : [];

function runSummary(run) {
  const chapter = chapterFor(run.chapterId);
  return {
    id: run.id, chapterId: chapter.id, status: run.status, gold: natural(run.gold),
    room: { number: Math.min(chapter.rooms, natural(run.room?.number)) },
    kills: natural(run.kills), turn: natural(run.turn),
    highestCombo: natural(run.highestCombo), level: natural(run.level),
  };
}

function isCompleted(run) {
  return Boolean(run && ['victory', 'defeat'].includes(run.status) && typeof run.id === 'string');
}

function parseProfile(raw) {
  const profile = defaultProfile();
  let stored;
  try { stored = JSON.parse(raw); } catch { return profile; }
  if (!stored || typeof stored !== 'object') return profile;

  profile.gold = natural(stored.gold);
  profile.gems = natural(stored.gems);
  profile.talents = Object.fromEntries(Object.entries(TALENTS).map(([key, talent]) => [
    key, Math.min(talent.max, natural(stored.talents?.[key])),
  ]));
  profile.completedChapters = stringList(stored.completedChapters);
  for (const chapter of CHAPTERS) {
    const previous = chapter === CHAPTERS[0] ? natural(stored.bestRoom) : 0;
    const best = Math.max(previous, natural(stored.bestRooms?.[chapter.id]));
    if (best) profile.bestRooms[chapter.id] = Math.min(chapter.rooms, best);
  }
  profile.completedRuns = natural(stored.completedRuns);
  profile.claimedRunIds = stringList(stored.claimedRunIds);
  if (Array.isArray(stored.pendingRuns)) {
    const seen = new Set(profile.claimedRunIds);
    for (const run of stored.pendingRuns) {
      if (!isCompleted(run) || seen.has(run.id)) continue;
      profile.pendingRuns.push(runSummary(run));
      seen.add(run.id);
    }
  }
  profile.ads = {
    goldDate: dateValue(stored.ads?.goldDate),
    gemsDate: dateValue(stored.ads?.gemsDate),
    interstitialCounter: natural(stored.ads?.interstitialCounter) % 3,
  };
  profile.purchases = {
    removeAds: stored.purchases?.removeAds === true,
    starterPack: stored.purchases?.starterPack === true,
    processedIds: stringList(stored.purchases?.processedIds),
    history: purchaseHistory(stored.purchases?.history),
  };
  for (const key of ['music', 'sound', 'shake', 'debug', 'unlockAll']) {
    if (typeof stored.settings?.[key] === 'boolean') profile.settings[key] = stored.settings[key];
  }
  for (const key of ['musicVolume', 'soundVolume']) {
    const volume = stored.settings?.[key];
    if (validVolume(volume)) profile.settings[key] = volume;
  }
  return profile;
}

export class ProfileStore {
  constructor(storage, locks = globalThis.navigator?.locks) {
    this.storage = storage;
    this.locks = locks;
    this.profile = this.read();
  }

  read() {
    try { return parseProfile((this.storage ?? globalThis.localStorage).getItem(SAVE_KEY)); } catch { return defaultProfile(); }
  }

  update(change) {
    const transaction = () => {
      const next = this.read();
      const result = change(next);
      if (result !== false) (this.storage ?? globalThis.localStorage).setItem(SAVE_KEY, JSON.stringify(next));
      this.profile = next;
      return result;
    };
    return this.locks ? this.locks.request(SAVE_KEY, transaction) : Promise.resolve().then(transaction);
  }

  buyTalent(id) {
    return this.update(profile => {
      const level = profile.talents[id] ?? 0;
      const cost = talentCost(level);
      if (!TALENTS[id] || level >= TALENTS[id].max || profile.gold < cost) return false;
      profile.gold -= cost;
      profile.talents[id] = level + 1;
      return true;
    });
  }

  exchange(gems) {
    return this.update(profile => {
      const offer = EXCHANGES.find(exchange => exchange.gems === gems);
      if (!offer || profile.gems < offer.gems) return false;
      profile.gems -= offer.gems;
      profile.gold += offer.gold;
      return true;
    });
  }

  spendGems(amount) {
    return this.update(profile => {
      if (!Number.isSafeInteger(amount) || amount <= 0 || profile.gems < amount) return false;
      profile.gems -= amount;
      return true;
    });
  }

  dailyAvailable(currency, date = new Date()) {
    return ['gems', 'gold'].includes(currency) && this.profile.ads[`${currency}Date`] !== localDate(date);
  }

  claimDaily(currency, date = new Date()) {
    return this.update(profile => {
      if (!['gems', 'gold'].includes(currency)) return false;
      const key = `${currency}Date`;
      const day = localDate(date);
      if (profile.ads[key] === day) return false;
      profile.ads[key] = day;
      profile[currency] += currency === 'gold' ? 100 : 10;
      return true;
    });
  }

  recordRoom(number, chapterId) {
    return this.update(profile => {
      const chapter = chapterFor(chapterId);
      if (!Number.isInteger(number) || number > chapter.rooms || number <= (profile.bestRooms[chapter.id] ?? 0)) return false;
      profile.bestRooms[chapter.id] = number;
      return true;
    });
  }

  recordResult(run) {
    if (!isCompleted(run)) return Promise.resolve(false);
    const summary = runSummary(run);
    return this.update(profile => {
      if (profile.claimedRunIds.includes(summary.id) || profile.pendingRuns.some(result => result.id === summary.id)) return false;
      profile.pendingRuns.push(summary);
      return true;
    });
  }

  claimRun(run, doubleGold = false) {
    return this.update(profile => {
      if (!isCompleted(run) || profile.claimedRunIds.includes(run.id)) return false;
      const chapter = chapterFor(run.chapterId);
      const gold = natural(run.gold) * (doubleGold ? 2 : 1);
      const firstClear = run.status === 'victory' && !profile.completedChapters.includes(chapter.id);
      const gems = firstClear ? chapter.firstClearGems : 0;
      if (firstClear) profile.completedChapters.push(chapter.id);
      profile.gold += gold;
      profile.gems += gems;
      profile.bestRooms[chapter.id] = Math.max(profile.bestRooms[chapter.id] ?? 0, Math.min(chapter.rooms, natural(run.room?.number)));
      profile.completedRuns++;
      profile.claimedRunIds.push(run.id);
      profile.pendingRuns = profile.pendingRuns.filter(result => result.id !== run.id);
      profile.ads.interstitialCounter = (profile.ads.interstitialCounter + 1) % 3;
      return { gold, gems, interstitial: profile.ads.interstitialCounter === 0 && !profile.purchases.removeAds };
    });
  }

  setVolume(id, volume) {
    return this.update(profile => {
      if (!['musicVolume', 'soundVolume'].includes(id) || !validVolume(volume)) return false;
      profile.settings[id] = volume;
      return true;
    });
  }

  toggleSetting(id, fallback = false) {
    return this.update(profile => {
      if (!Object.hasOwn(profile.settings, id) || typeof profile.settings[id] === 'number') return false;
      profile.settings[id] = !(profile.settings[id] ?? fallback);
      if (id === 'unlockAll' && profile.settings.unlockAll) profile.settings.debug = true;
      return true;
    });
  }
}
