// Mounts the village and keeps the 1920 x 1080 scene scaled to fit the window, centred.
(function () {
  var SCENE_W = 1920, SCENE_H = 1080;
  var stage = document.getElementById("stage");
  var game = document.getElementById("game");
  var village = null;

  function fit() {
    var w = stage.clientWidth, hgt = stage.clientHeight;
    var s = Math.min(w / SCENE_W, hgt / SCENE_H);
    var left = Math.round((w - SCENE_W * s) / 2), top = Math.round((hgt - SCENE_H * s) / 2);
    game.style.transform = "translate(" + left + "px, " + top + "px) scale(" + s + ")";
    if (village) village.forceUpdate();   // some layouts (tickets, fine print) switch at phone width
  }

  var resizeQueued = false;
  window.addEventListener("resize", function () {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(function () { resizeQueued = false; fit(); });
  });

  fit();
  ReactDOM.createRoot(game).render(
    React.createElement(GameHost, { logic: Village, view: renderVillage, ref: function (c) { village = c; } })
  );
})();
