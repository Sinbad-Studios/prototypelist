// Playtest bridge for a game page. Load it in the game's <head>:
//   <script src="/playtest/shim.js" data-game="tidepop"></script>
// Games call window.Playtest?.progress(levelNumber, 'label') at each level
// start, game over and win. Tracking itself runs in the /play/<slug> page,
// which shows this game in an iframe; calls are posted up to it.
// Opened directly (not in that frame), the page redirects to /play/<slug>.
(function () {
  var script = document.currentScript;
  var slug = script && script.dataset.game;
  if (!slug) return;
  if (window.parent === window) {
    location.replace('/play/' + encodeURIComponent(slug));
    return;
  }
  window.Playtest = {
    game: slug,
    progress: function (level, label) {
      window.parent.postMessage(
        { type: 'playtest:progress', game: slug, level: level, label: label == null ? null : String(label) },
        location.origin
      );
    }
  };
})();
