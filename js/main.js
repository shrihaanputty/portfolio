// Mounts the village and keeps the 1920 x 1080 scene scaled to fit the window, centred.
(function () {
  var SCENE_W = 1920, SCENE_H = 1080;
  var stage = document.getElementById("stage");
  var game = document.getElementById("game");
  var village = null;

  // Phones and tablets: keep the scene clear of the notch and rounded corners (the safe area). Laptops: the whole window.
  var probe = null;
  function safeInsets() {
    if (!(window.DEVICE && DEVICE.touch)) return { t: 0, r: 0, b: 0, l: 0 };
    if (!probe) {
      probe = document.createElement("div");
      probe.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;" +
        "padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
      document.body.appendChild(probe);
    }
    var cs = getComputedStyle(probe);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }

  function fit() {
    var ins = safeInsets();
    var w = stage.clientWidth - ins.l - ins.r, hgt = stage.clientHeight - ins.t - ins.b;
    var s = Math.min(w / SCENE_W, hgt / SCENE_H);
    var left = Math.round(ins.l + (w - SCENE_W * s) / 2), top = Math.round(ins.t + (hgt - SCENE_H * s) / 2);
    if (window.DEVICE) DEVICE.stageScale = s;
    if (window.DEVICE && DEVICE.touch) {                 // touch: --k = scene px per screen px, so the CSS can keep text >= 12 px
      game.style.setProperty("--k", (1 / s).toFixed(4));
      document.documentElement.style.setProperty("--stage-scale", s.toFixed(4));
    }
    game.style.transform = "translate(" + left + "px, " + top + "px) scale(" + s + ")";
    if (village) village.forceUpdate();   // some layouts (tickets, fine print) switch at phone width
  }

  var resizeQueued = false;
  window.addEventListener("resize", function () {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(function () { resizeQueued = false; fit(); });
  });
  if (window.DEVICE && DEVICE.touch) DEVICE.onChange(function () { fit(); });   // turned, or the address bar moved

  fit();
  ReactDOM.createRoot(game).render(
    React.createElement(GameHost, { logic: Village, view: renderVillage, ref: function (c) { village = c; } })
  );
})();
