const REWARDED = new Set(['revive', 'double', 'reroll', 'dailyGold', 'dailyGems']);

export class AdService {
  constructor({ clock = () => performance.now(), outcome = () => 'completed' } = {}) {
    this.clock = clock;
    this.outcome = outcome;
    this.active = null;
  }

  isRewardedAdAvailable(placementId) {
    return REWARDED.has(placementId) && !this.active;
  }

  showRewardedAd(placementId) {
    if (!this.isRewardedAdAvailable(placementId)) return Promise.resolve({ status: 'unavailable' });
    return this.show(placementId, 5000);
  }

  showInterstitialAd() {
    if (this.active) return Promise.resolve({ status: 'unavailable' });
    return this.show('interstitial', 3000);
  }

  show(placementId, duration) {
    return new Promise(resolve => {
      this.active = { placementId, duration, started: this.clock(), resolve };
    });
  }

  remaining() {
    if (!this.active) return 0;
    return Math.max(0, this.active.duration - (this.clock() - this.active.started));
  }

  finish(cancel = false) {
    const ad = this.active;
    if (!ad || (!cancel && this.remaining() > 0)) return false;
    this.active = null;
    ad.resolve({ status: cancel ? 'canceled' : this.outcome(ad.placementId) });
    return true;
  }
}
