// Petalbrook Vale — boot, game loop and screenshot staging hook.
(function () {
  "use strict";
  var PB = window.PB;
  var canvas = document.getElementById("garden");
  var ctx = canvas.getContext("2d");
  var state = PB.newGame();

  var params = new URLSearchParams(window.location.search);
  var shot = params.get("shot");
  if (shot) {
    state.time = 12;
    PB.applyShot(state, shot);
    if (state.tool === "water") state.wateringAt = state.time;
  }

  PB.attachInput(canvas, state);

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot && state.mode !== "pause") state.time += dt;
    PB.render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Exposed for playtests: drive the real game logic from a test harness.
  window.__petalbrook = { PB: PB, state: state, canvas: canvas };
})();
