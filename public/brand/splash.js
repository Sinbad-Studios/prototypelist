// Sinbad Studios splash: black screen, logo fades in, holds, then the
// whole overlay fades out to reveal the game. Load it in the game's <head>
// so the overlay covers the page before anything paints:
//   <script src="/brand/splash.js"></script>
// (absolute URL on the playtest site when the game is hosted elsewhere).
// Tap, click or any key skips it.
(function () {
  // Resolve the logo next to this script, so games hosted on another origin
  // still load it from the playtest site.
  var me = document.currentScript;
  var LOGO = '/brand/sinbad-logo.webp';
  try { if (me && me.src) LOGO = new URL('sinbad-logo.webp', me.src).href; } catch (e) {}
  var FADE_IN = 1200, HOLD = 2000, FADE_OUT = 900;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    FADE_IN = 0; HOLD = 900; FADE_OUT = 200;
  }

  var css =
    '#sb-splash{position:fixed;inset:0;z-index:2147483647;background:#000;' +
    'display:flex;align-items:center;justify-content:center;cursor:pointer;' +
    'transition:opacity ' + FADE_OUT + 'ms ease}' +
    '#sb-splash img{width:min(48vmin,192px);height:auto;opacity:0;' +
    'transform:scale(.96);transition:opacity ' + FADE_IN + 'ms ease,transform ' +
    (FADE_IN + HOLD) + 'ms ease-out}' +
    '#sb-splash.in img{opacity:1;transform:scale(1)}' +
    '#sb-splash.out{opacity:0;pointer-events:none}';

  var style = document.createElement('style');
  style.textContent = css;
  var root = document.documentElement;
  (document.head || root).appendChild(style);

  var el = document.createElement('div');
  el.id = 'sb-splash';
  el.setAttribute('aria-hidden', 'true');
  var img = new Image();
  img.alt = '';
  img.src = LOGO;
  el.appendChild(img);
  root.appendChild(el);

  var started = false, done = false, timer;

  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    el.classList.add('out');
    setTimeout(function () {
      el.remove();
      style.remove();
    }, FADE_OUT + 50);
    removeEventListener('keydown', finish, true);
  }

  function start() {
    if (started) return;
    started = true;
    // Two frames so the opacity:0 state paints before the transition starts.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.classList.add('in');
        timer = setTimeout(finish, FADE_IN + HOLD);
      });
    });
  }

  if (img.complete) start();
  else {
    img.onload = img.onerror = start;
    setTimeout(start, 1500); // don't hang on a slow or missing logo
  }

  el.addEventListener('pointerdown', finish);
  addEventListener('keydown', finish, true);
})();
