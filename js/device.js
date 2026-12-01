// ===== Phones and tablets =====
// Loads first, in <head>. On a laptop/desktop (a fine pointer that can hover) it does nothing at all.
// On a touch device it:
//   - works out phone vs tablet and the device's natural orientation, and marks <html> with classes
//     (touch, phone | tablet, portrait, rotate) so the CSS can adapt;
//   - shows the "turn your phone sideways" nudge in portrait (phones, and tablets that are naturally portrait),
//     and while it's up, or while the tab is hidden, pauses the whole site: timers, animation frames,
//     CSS/JS animations and sound. Turning back to landscape carries on from exactly where it stopped.
// Other scripts read window.DEVICE: { touch, phone, tablet, naturalLandscape, portrait, nudge, paused, dpr(), onChange(fn) }.
(function () {
  var win = window, doc = document, root = doc.documentElement;
  var mm = function (q) { try { return !!(win.matchMedia && win.matchMedia(q).matches); } catch (e) { return false; } };
  // ?touch=1 forces touch mode: for testing landscape phones and tablets in a desktop browser's device emulator.
  var forced = /[?&]touch=1(&|$)/.test(win.location.search);
  var touch = !mm("(hover: hover) and (pointer: fine)") || forced;
  var D = win.DEVICE = { touch: touch, phone: false, tablet: false, naturalLandscape: false, portrait: false, nudge: false, paused: false,
    dpr: function () { var d = win.devicePixelRatio || 1; return touch ? Math.min(d, 2) : d; },   // canvases on phones: at most 2x
    onChange: function (fn) { listeners.push(fn); },
    offChange: function (fn) { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } };
  var listeners = [];
  if (!touch) return;

  // ---------- what kind of device, which way up ----------
  function angle() {
    var a = win.screen && win.screen.orientation && typeof win.screen.orientation.angle === "number" ? win.screen.orientation.angle
      : (typeof win.orientation === "number" ? win.orientation : 0);
    return ((a % 360) + 360) % 360;
  }
  function tell() { listeners.slice().forEach(function (fn) { try { fn(D); } catch (e) {} }); }
  function measure() {
    var w = win.innerWidth, h = win.innerHeight, sw = (!forced && win.screen && win.screen.width) || w, sh = (!forced && win.screen && win.screen.height) || h;
    var wide = w > h, a = angle();
    D.tablet = Math.min(sw, sh) >= 600;
    D.phone = !D.tablet;
    D.naturalLandscape = (a === 0 || a === 180) ? wide : !wide;   // wider than tall when held at 0 or 180 degrees
    D.portrait = h > w;
    D.nudge = D.portrait && !(D.tablet && D.naturalLandscape);
    root.classList.add("touch");
    root.classList.toggle("phone", D.phone);
    root.classList.toggle("tablet", D.tablet);
    root.classList.toggle("portrait", D.portrait);
    root.classList.toggle("rotate", D.nudge);
    // turning to portrait: tell the page first (the dojo pauses its fight itself, so it knows to carry on afterwards), then pause;
    // turning back: let everything run again first, then tell the page
    if (D.nudge) { tell(); setPause("rotate", true); } else { setPause("rotate", false); tell(); }
  }

  // ---------- pausing everything ----------
  // Timers and animation frames are wrapped once, here, before any other script runs. While paused, a timeout or frame that
  // comes due is held back and runs on resume; interval ticks are skipped. Animations are paused and played again.
  var reasons = {}, held = [], heldFrames = [], pausedAnims = [];
  var _setTimeout = win.setTimeout.bind(win), _clearTimeout = win.clearTimeout.bind(win);
  var _setInterval = win.setInterval.bind(win);
  var _raf = win.requestAnimationFrame ? win.requestAnimationFrame.bind(win) : null;
  var _caf = win.cancelAnimationFrame ? win.cancelAnimationFrame.bind(win) : null;

  win.setTimeout = function (fn, ms) {
    if (typeof fn !== "function") return _setTimeout.apply(win, arguments);
    var args = Array.prototype.slice.call(arguments, 2), id;
    id = _setTimeout(function () {
      if (D.paused) held.push({ id: id, run: function () { fn.apply(win, args); } });
      else fn.apply(win, args);
    }, ms);
    return id;
  };
  win.clearTimeout = function (id) {
    for (var i = held.length - 1; i >= 0; i--) if (held[i].id === id) held.splice(i, 1);
    return _clearTimeout(id);
  };
  win.setInterval = function (fn, ms) {
    if (typeof fn !== "function") return _setInterval.apply(win, arguments);
    var args = Array.prototype.slice.call(arguments, 2);
    return _setInterval(function () { if (!D.paused) fn.apply(win, args); }, ms);
  };
  if (_raf) {
    win.requestAnimationFrame = function (fn) {
      var id = _raf(function (ts) {
        if (D.paused) heldFrames.push({ id: id, fn: fn });
        else fn(ts);
      });
      return id;
    };
    win.cancelAnimationFrame = function (id) {
      for (var i = heldFrames.length - 1; i >= 0; i--) if (heldFrames[i].id === id) heldFrames.splice(i, 1);
      return _caf(id);
    };
  }

  function inNudge(a) {
    var t = a && a.effect && a.effect.target;
    return !!(t && t.closest && t.closest("#rotate-nudge"));
  }
  function setPause(reason, on) {
    if (on) reasons[reason] = true; else delete reasons[reason];
    var now = Object.keys(reasons).length > 0;
    if (now === D.paused) return;
    D.paused = now;
    root.classList.toggle("paused", now);
    if (now) {
      try { win.dispatchEvent(new Event("blur")); } catch (e) {}          // the dojo pauses its fight, held keys are let go
      try {
        pausedAnims = (doc.getAnimations ? doc.getAnimations() : []).filter(function (a) { return a.playState === "running" && !inNudge(a); });
        pausedAnims.forEach(function (a) { a.pause(); });
      } catch (e) { pausedAnims = []; }
      try { var ac = win.DOJO_SOUND && win.DOJO_SOUND.ctx; if (ac && ac.state === "running") { ac.suspend(); D._audio = ac; } } catch (e) {}
    } else {
      pausedAnims.forEach(function (a) { try { a.play(); } catch (e) {} });
      pausedAnims = [];
      try { if (D._audio) { D._audio.resume(); D._audio = null; } } catch (e) {}
      var t = held; held = [];
      t.forEach(function (h) { _setTimeout(h.run, 0); });
      var f = heldFrames; heldFrames = [];
      f.forEach(function (h) { _raf(h.fn); });
    }
  }
  D.setPause = setPause;
  D.realTimeout = _setTimeout;   // a timer that keeps running while paused (tests)

  doc.addEventListener("visibilitychange", function () { setPause("hidden", doc.hidden); });
  win.addEventListener("resize", measure);
  win.addEventListener("orientationchange", function () { measure(); _setTimeout(measure, 300); });   // iOS reports the new size a moment later
  try { if (win.screen && win.screen.orientation) win.screen.orientation.addEventListener("change", measure); } catch (e) {}

  // No pinch-zoom on iOS (it ignores user-scalable=no); double-tap zoom is off through touch-action in the CSS.
  doc.addEventListener("gesturestart", function (e) { e.preventDefault(); });

  // ---------- the nudge: Android Chrome can go fullscreen and lock landscape ----------
  var ua = navigator.userAgent || "";
  D.canLock = /Android/i.test(ua) && /Chrome\//.test(ua) && !!root.requestFullscreen;
  function wireNudge() {
    var btn = doc.getElementById("rotate-full");
    if (!btn) return;
    if (!D.canLock) { btn.hidden = true; return; }
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var fail = function () { btn.hidden = true; };
      try {
        var p = root.requestFullscreen({ navigationUI: "hide" });
        Promise.resolve(p).then(function () {
          try { return win.screen.orientation.lock("landscape"); } catch (e) { fail(); }
        }).then(null, fail);
      } catch (e) { fail(); }
    });
  }

  measure();
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { wireNudge(); measure(); });
  else wireNudge();
})();
