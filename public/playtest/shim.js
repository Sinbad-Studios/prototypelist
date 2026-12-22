// Playtest bridge for a game page. Load it in the game's <head> from the
// playtest site (absolute URL when the game is hosted elsewhere):
//   <script src="https://<playtest host>/playtest/shim.js" data-game="tidepop"></script>
// Games call window.Playtest?.progress(levelNumber, 'label') at each level
// start, game over and win. Tracking itself runs in the /play/<slug> page,
// which shows this game in an iframe; calls are posted up to it.
// The shim also posts a throttled 'playtest:active' ping on player input, so
// the play page can tell active time from idle time even across origins.
// Opened directly (not in that frame), the page redirects to /play/<slug> on
// the site that served this script, except on a local dev server (localhost,
// 127.0.0.1, [::1], *.localhost) or a file:// page, where the game runs on its
// own so developers can test it without the playtest site.
(function () {
  var script = document.currentScript;
  var slug = script && script.dataset.game;
  if (!slug) return;
  var home = location.origin;
  try { if (script.src) home = new URL(script.src, location.href).origin; } catch (e) {}
  var host = location.hostname || '';
  var isLocal = location.protocol === 'file:' ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host) || /\.localhost$/.test(host);
  if (window.parent === window) {
    if (isLocal) return;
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

  // Gameplay recording. The play page sends 'playtest:record' / 'playtest:stop';
  // the largest canvas is recorded here (the page can't reach it across origins)
  // and the finished clip is posted back up as a Blob.
  var MIMES = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'];
  var MAX_RECORD_MS = 120000;
  var rec = null, chunks = [], capTimer = null;

  function biggestCanvas() {
    var list = document.querySelectorAll ? document.querySelectorAll('canvas') : [];
    var best = null, area = 0;
    for (var i = 0; i < list.length; i++) {
      var a = list[i].width * list[i].height;
      if (a > area) { area = a; best = list[i]; }
    }
    return best;
  }

  function startRecording() {
    if (rec) return;
    var canvas = biggestCanvas();
    var MR = window.MediaRecorder;
    if (!canvas || typeof canvas.captureStream !== 'function' || !MR) {
      post({ type: 'playtest:record-error', game: slug, reason: 'unsupported' });
      return;
    }
    var mime = '';
    for (var i = 0; i < MIMES.length; i++) {
      if (!MR.isTypeSupported || MR.isTypeSupported(MIMES[i])) { mime = MIMES[i]; break; }
    }
    try {
      var r = new MR(canvas.captureStream(30), mime ? { mimeType: mime } : undefined);
      chunks = [];
      r.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      r.onstop = function () {
        var type = r.mimeType || mime || 'video/webm';
        if (capTimer) { clearTimeout(capTimer); capTimer = null; }
        rec = null;
        post({ type: 'playtest:clip', game: slug, blob: new Blob(chunks, { type: type }), mime: type });
        chunks = [];
      };
      r.start(1000);
      rec = r;
      capTimer = setTimeout(stopRecording, MAX_RECORD_MS);
      post({ type: 'playtest:recording', game: slug });
    } catch (e) {
      rec = null;
      post({ type: 'playtest:record-error', game: slug, reason: 'failed' });
    }
  }

  function stopRecording() {
    if (rec && rec.state !== 'inactive') rec.stop();
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== window.parent || !d || d.game !== slug) return;
    if (d.type === 'playtest:record') startRecording();
    else if (d.type === 'playtest:stop') stopRecording();
  });

  window.Playtest = {
    game: slug,
    progress: function (level, label) {
      post({ type: 'playtest:progress', game: slug, level: level, label: label == null ? null : String(label) });
    }
  };
})();
