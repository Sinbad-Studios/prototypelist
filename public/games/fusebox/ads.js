// Rewarded-ad hook. FuseBox ships without an ad SDK, so MockAds stands in
// for one with the same contract a real SDK adapter would need:
//   load(placement) → Promise<'ready' | 'failed' | 'timeout'>
// The game then plays the ad and decides 'rewarded' or 'skipped' itself.
// No network is used. Testers can force a no-fill or a stalled load from
// the Debug sheet to exercise the fallbacks.
export const AD_SECONDS = 2.4;   // length of the placeholder ad
export const LOAD_TIMEOUT = 6;   // seconds before a stalled load gives up
export const FILL_MODES = { fill: 'Fill', none: 'No fill', slow: 'Stall' };

export class MockAds {
  constructor(mode = 'fill', wait = (ms, value) => new Promise(r => setTimeout(() => r(value), ms))) {
    this.mode = mode;
    this.wait = wait;
  }
  load(placement) {
    void placement; // A real adapter would map this to an ad unit ID.
    const loaded = this.mode === 'fill' ? this.wait(350, 'ready')
      : this.mode === 'none' ? this.wait(700, 'failed')
      : new Promise(() => {}); // stalls until the timeout below wins
    return Promise.race([loaded, this.wait(LOAD_TIMEOUT * 1000, 'timeout')]);
  }
}
