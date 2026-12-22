// Playtest bridge for a game page. Load it in the game's <head> from the
// playtest site (absolute URL when the game is hosted elsewhere):
//   <script src="https://<playtest host>/playtest/shim.js" data-game="tidepop"></script>
// Games call window.Playtest?.progress(levelNumber, 'label') at each level
// start, game over and win. Tracking itself runs in the /play/<slug> page,
// which shows this game in an iframe; calls are posted up to it.
// The shim also posts a throttled 'playtest:active' ping on player input, so
// the play page can tell active time from idle time even across origins.
// Opened directly (not in that frame), the page redirects to /play/<slug> on
// the site that served this script.
(function () {
  var script = document.currentScript;
  var slug = script && script.dataset.game;
  if (!slug) return;
  var home = location.origin;
  try { if (script.src) home = new URL(script.src, location.href).origin; } catch (e) {}
  if (window.parent === window) {
    location.replace(home + '/play/' + encodeURIComponent(slug));
    return;
  }
  // The play page checks the sender's origin, and the payload holds only a
  // level and a label, so any parent origin may receive it.
  function post(msg) { window.parent.postMessage(msg, '*'); }

  var ACTIVE_EVERY_MS = 5000;
  var lastActive = 0;
  function onInput() {
    var now = Date.now();
    if (now - lastActive < ACTIVE_EVERY_MS) return;
    lastActive = now;
    post({ type: 'playtest:active', game: slug });
  }
  var events = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove'];
  for (var i = 0; i < events.length; i++) {
    window.addEventListener(events[i], onInput, { capture: true, passive: true });
  }

  window.Playtest = {
    game: slug,
    progress: function (level, label) {
      post({ type: 'playtest:progress', game: slug, level: level, label: label == null ? null : String(label) });
    }
  };
})();
