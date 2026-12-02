// Petalbrook Vale — mouse and keyboard input.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});

  function zoneAt(x, y) {
    for (var i = PB.zones.length - 1; i >= 0; i--) {
      var z = PB.zones[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
    }
    return null;
  }

  PB.handleClick = function (state, x, y) {
    var z = zoneAt(x, y);
    if (!z) return;
    if (z.action === "overlay") { PB.overlayAction(state); return; }
    if (state.mode !== "play") return;
    if (z.action === "plot") PB.applyTool(state, z.index);
    else if (z.action === "well") PB.refillCan(state);
    else if (z.action === "tool") state.tool = z.tool;
    else if (z.action === "seed") { state.selectedSeed = z.crop; state.tool = "plant"; }
    else if (z.action === "buy") PB.buySeed(state, z.crop);
    else if (z.action === "sell") PB.sellHarvest(state);
    else if (z.action === "endDay") PB.endDay(state);
    else if (z.action === "help") state.mode = "help";
  };

  PB.handleHover = function (state, x, y) {
    var z = zoneAt(x, y);
    state.hoverPlot = z && z.action === "plot" ? z.index : -1;
  };

  PB.overlayAction = function (state) {
    if (state.mode === "title" || state.mode === "help" || state.mode === "pause") state.mode = "play";
    else if (state.mode === "win" || state.mode === "done") PB.restart(state);
  };

  PB.restart = function (state) {
    var fresh = PB.newGame();
    fresh.mode = "play";
    Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
  };

  function moveSelection(state, dc, dr) {
    var col = state.selectedPlot % PB.COLS;
    var row = Math.floor(state.selectedPlot / PB.COLS);
    col = Math.max(0, Math.min(PB.COLS - 1, col + dc));
    row = Math.max(0, Math.min(PB.ROWS - 1, row + dr));
    state.selectedPlot = row * PB.COLS + col;
  }

  PB.handleKey = function (state, key) {
    var k = key.toLowerCase();
    if (state.mode === "title" && (k === "enter" || k === " ")) { state.mode = "play"; return; }
    if ((state.mode === "win" || state.mode === "done") && k === "r") { PB.restart(state); return; }
    if (k === "?") { state.mode = state.mode === "help" ? "play" : "help"; return; }
    if (state.mode === "help" && (k === "escape" || k === "enter")) { state.mode = "play"; return; }
    if (k === "p") { state.mode = state.mode === "pause" ? "play" : state.mode === "play" ? "pause" : state.mode; return; }
    if (state.mode !== "play") return;
    if (k >= "1" && k <= "6") {
      state.selectedSeed = PB.CROPS[Number(k) - 1].id;
      state.tool = "plant";
    } else if (k === "q") state.tool = "water";
    else if (k === "e") state.tool = "harvest";
    else if (k === "h") state.tool = "hoe";
    else if (k === "arrowleft" || k === "a") moveSelection(state, -1, 0);
    else if (k === "arrowright" || k === "d") moveSelection(state, 1, 0);
    else if (k === "arrowup" || k === "w") moveSelection(state, 0, -1);
    else if (k === "arrowdown" || k === "s") moveSelection(state, 0, 1);
    else if (k === "enter" || k === " ") PB.applyTool(state, state.selectedPlot);
    else if (k === "n") PB.endDay(state);
    else if (k === "m") PB.sellHarvest(state);
    else if (k === "f") PB.refillCan(state);
    else if (k === "r") PB.restart(state);
  };

  PB.attachInput = function (canvas, state) {
    function toGame(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (PB.W / rect.width),
        y: (ev.clientY - rect.top) * (PB.H / rect.height)
      };
    }
    canvas.addEventListener("click", function (ev) {
      var p = toGame(ev);
      PB.handleClick(state, p.x, p.y);
    });
    canvas.addEventListener("mousemove", function (ev) {
      var p = toGame(ev);
      PB.handleHover(state, p.x, p.y);
    });
    window.addEventListener("keydown", function (ev) {
      if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(ev.key) >= 0) ev.preventDefault();
      PB.handleKey(state, ev.key);
    });
  };
})();
