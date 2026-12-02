// Petalbrook Vale — canvas rendering: vale, beds, crops, gardener and panels.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});
  PB.zones = [];

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  PB.roundRect = rr;

  function text(ctx, str, x, y, size, color, align, weight) {
    ctx.fillStyle = color;
    ctx.font = (weight || "600") + " " + size + "px Georgia, serif";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }
  PB.text = text;

  function circle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function leaf(ctx, x, y, len, angle, color) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.55, -len * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.55, len * 0.34, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawSkyAndVale(ctx, state, season) {
    var grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, season.sky[0]);
    grad.addColorStop(0.42, season.sky[1]);
    grad.addColorStop(0.43, season.grass);
    grad.addColorStop(1, season.grass);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, PB.W, PB.H);
    // Sun or soft winter disc.
    circle(ctx, 848, 96, 30, season.id === "winter" ? "#eef6fb" : "#ffd94d");
    circle(ctx, 848, 96, 40, "rgba(255,217,77,0.22)");
    // Clouds drift slowly.
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    for (var c = 0; c < 4; c++) {
      var cx = ((c * 330 + state.time * (4 + c)) % 1050) - 60;
      var cy = 84 + c * 13;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 4, 38, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling hills behind the fence.
    ctx.fillStyle = season.hill;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.quadraticCurveTo(180, 92, 390, 138);
    ctx.quadraticCurveTo(610, 86, 820, 132);
    ctx.quadraticCurveTo(1040, 92, 1280, 140);
    ctx.lineTo(1280, 190); ctx.lineTo(0, 190);
    ctx.closePath(); ctx.fill();
    // Meadow speckles and border flowers.
    for (var i = 0; i < 150; i++) {
      var gx = PB.speckle(i + 3) * 900, gy = 150 + PB.speckle(i + 90) * 430;
      ctx.fillStyle = i % 7 === 0 ? season.accent : "rgba(255,255,255,0.35)";
      ctx.fillRect(gx, gy, 3, 3);
    }
    drawTree(ctx, 872, 150, season, 1);
    drawTree(ctx, 18, 154, season, 0.8);
    // Picket fence along the back of the beds.
    ctx.fillStyle = "#f3e5c3";
    for (var f = 0; f < 30; f++) {
      var fx = 24 + f * 29;
      ctx.fillRect(fx, 122, 7, 30);
      ctx.beginPath(); ctx.moveTo(fx, 122); ctx.lineTo(fx + 3.5, 114); ctx.lineTo(fx + 7, 122); ctx.fill();
    }
    ctx.fillRect(18, 132, 876, 5);
  }

  function drawTree(ctx, x, y, season, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(-6, -52, 12, 54);
    var blobs = [[0, -86, 36], [-30, -66, 26], [30, -66, 26], [0, -58, 30]];
    blobs.forEach(function (b) { circle(ctx, b[0], b[1], b[2], season.leaf); });
    if (season.id === "spring") blobs.forEach(function (b) { circle(ctx, b[0] - 8, b[1] - 6, 7, "#f9c6da"); circle(ctx, b[0] + 12, b[1] + 4, 6, "#f9c6da"); });
    if (season.id === "autumn") blobs.forEach(function (b) { circle(ctx, b[0] + 6, b[1] - 8, 8, "#e8a13a"); });
    if (season.id === "winter") blobs.forEach(function (b) { circle(ctx, b[0], b[1] - 14, 13, "rgba(255,255,255,0.85)"); });
    if (season.id === "summer") blobs.forEach(function (b) { circle(ctx, b[0] - 10, b[1] + 2, 5, "#e63946"); circle(ctx, b[0] + 14, b[1] - 10, 5, "#e63946"); });
    ctx.restore();
  }

  // One crop plant at a growth stage: seed, sprout, young, budding, ripe.
  function drawPlant(ctx, crop, stage, x, y, s, sway) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
    if (stage === 0) {
      circle(ctx, -7 * s, -2 * s, 3.4 * s, "#e8dcc0");
      circle(ctx, 6 * s, -1 * s, 3.4 * s, "#d9c9a3");
      leaf(ctx, 0, -3 * s, 9 * s, -1.25, crop.leaf);
    } else {
      var h = [0, 16, 30, 40, 46][stage] * s;
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3.4 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2 * s, -h * 0.6, 0, -h); ctx.stroke();
      var leaves = 2 + stage;
      for (var i = 0; i < leaves; i++) {
        var ly = -h * (0.25 + 0.65 * (i / Math.max(1, leaves - 1)));
        leaf(ctx, 0, ly, (13 + stage * 3) * s, i % 2 ? -0.55 : Math.PI + 0.55, crop.leaf);
      }
      if (stage >= 2) circle(ctx, 0, -h - 3 * s, (5 + stage) * s, crop.leaf);
      if (stage === 3) {
        circle(ctx, -11 * s, -h - 6 * s, 5.5 * s, crop.flower);
        circle(ctx, 11 * s, -h - 4 * s, 5.5 * s, crop.flower);
        circle(ctx, 0, -h - 13 * s, 6 * s, crop.flower);
        circle(ctx, 0, -h - 13 * s, 2.4 * s, "#ffb703");
      }
      if (stage === 4) drawFruit(ctx, crop, h, s);
    }
    ctx.restore();
  }

  function drawFruit(ctx, crop, h, s) {
    var spots = [[-14, -h - 2], [13, -h - 8], [0, -h - 18], [-7, -h + 10], [10, -h + 8]];
    spots.forEach(function (p) {
      if (crop.id === "carrot") {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.moveTo(p[0] * s - 5 * s, p[1] * s);
        ctx.lineTo(p[0] * s + 5 * s, p[1] * s);
        ctx.lineTo(p[0] * s, p[1] * s + 15 * s);
        ctx.closePath(); ctx.fill();
      } else if (crop.id === "kale") {
        leaf(ctx, p[0] * s, p[1] * s, 17 * s, -0.9, crop.fruit);
        leaf(ctx, p[0] * s, p[1] * s, 17 * s, -2.2, "#35b58f");
      } else if (crop.id === "melon") {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(p[0] * s, p[1] * s, 11 * s, 8.5 * s, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e0a800"; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.ellipse(p[0] * s, p[1] * s, 6 * s, 8 * s, 0.3, 0, Math.PI * 2); ctx.stroke();
      } else if (crop.id === "pea") {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(p[0] * s, p[1] * s, 5 * s, 10 * s, 0.5, 0, Math.PI * 2); ctx.fill();
        circle(ctx, p[0] * s, p[1] * s - 3 * s, 2.2 * s, "#d8f7b0");
        circle(ctx, p[0] * s + 1 * s, p[1] * s + 3 * s, 2.2 * s, "#d8f7b0");
      } else {
        circle(ctx, p[0] * s, p[1] * s, (crop.id === "tomato" ? 8 : 7) * s, crop.fruit);
        circle(ctx, p[0] * s - 2.5 * s, p[1] * s - 2.5 * s, 2.2 * s, "rgba(255,255,255,0.65)");
      }
    });
  }

  function drawBeds(ctx, state) {
    state.plots.forEach(function (plot, index) {
      var r = PB.plotRect(index);
      // Raised-bed timber frame.
      ctx.fillStyle = "#8a5a2b"; rr(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 12, 9); ctx.fill();
      ctx.fillStyle = "#a06a33"; rr(ctx, r.x - 5, r.y - 5, r.w + 10, 10, 6); ctx.fill();
      // Soil, darker when watered.
      ctx.fillStyle = plot.watered ? "#4a2f1d" : "#6b4423";
      rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 3;
      for (var row = 0; row < 3; row++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, r.y + 20 + row * 24);
        ctx.lineTo(r.x + r.w - 8, r.y + 20 + row * 24);
        ctx.stroke();
      }
      if (plot.watered) {
        ctx.fillStyle = "rgba(120,190,255,0.20)";
        rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
        text(ctx, "💧", r.x + r.w - 14, r.y + 13, 14, "#bfe6ff", "center");
      }
      if (plot.crop) {
        var crop = PB.cropById(plot.crop);
        var stage = PB.stageOf(plot);
        var sway = Math.sin(state.time * 1.6 + index) * 0.03;
        drawPlant(ctx, crop, stage, r.x + 30, r.y + r.h - 12, 0.92, sway);
        drawPlant(ctx, crop, stage, r.x + 60, r.y + r.h - 8, 1.05, -sway);
        drawPlant(ctx, crop, stage, r.x + 90, r.y + r.h - 12, 0.92, sway * 0.7);
        // Growth pips under the crop name tag.
        ctx.fillStyle = "rgba(255,248,225,0.92)";
        rr(ctx, r.x + 5, r.y + 4, 74, 17, 8); ctx.fill();
        text(ctx, crop.name, r.x + 10, r.y + 13, 10.5, "#4a3419", "left", "700");
        for (var p = 0; p < 5; p++) {
          circle(ctx, r.x + 88 + p * 6.4, r.y + 12.5, 2.6, p <= stage ? "#57a84b" : "rgba(255,255,255,0.45)");
        }
        if (PB.isRipe(plot)) text(ctx, "RIPE!", r.x + r.w / 2, r.y + 32, 15, "#ffe45e", "center", "800");
      } else {
        text(ctx, "empty bed", r.x + r.w / 2, r.y + r.h / 2 + 4, 12, "rgba(255,240,210,0.55)", "center", "600");
      }
      if (plot.weed) {
        for (var w = 0; w < 5; w++) {
          var wx = r.x + 14 + PB.speckle(index * 9 + w) * (r.w - 28);
          leaf(ctx, wx, r.y + r.h - 8, 20, -1.9 + w * 0.35, "#7d8f3a");
        }
        text(ctx, "weeds!", r.x + r.w - 26, r.y + r.h - 12, 11, "#e7f0a0", "center", "700");
      }
      if (index === state.selectedPlot && state.mode === "play") {
        ctx.strokeStyle = "#ffe45e"; ctx.lineWidth = 3.5;
        rr(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 18, 11); ctx.stroke();
      }
      if (index === state.hoverPlot && state.mode === "play") {
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
        rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 14, 10); ctx.stroke();
      }
      PB.zones.push({ x: r.x - 5, y: r.y - 5, w: r.w + 10, h: r.h + 12, action: "plot", index: index });
    });
  }

  // The gardener, watering can in hand, beside the selected bed.
  function drawGardener(ctx, state) {
    var r = PB.plotRect(state.selectedPlot);
    var bob = Math.sin(state.time * 2.2) * 2;
    var x = Math.min(884, r.x + r.w + 6);
    var y = r.y + r.h + 16 + bob;
    var watering = state.time - state.wateringAt < 1.1;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Boots and overalls.
    ctx.fillStyle = "#5b3a1e"; ctx.fillRect(-15, -8, 12, 9); ctx.fillRect(4, -8, 12, 9);
    ctx.fillStyle = "#3e6fb0"; ctx.fillRect(-14, -44, 11, 38); ctx.fillRect(3, -44, 11, 38);
    ctx.fillRect(-16, -72, 32, 32);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(-16, -72, 32, 8);
    // Head and straw hat.
    circle(ctx, 0, -86, 15, "#f2c49b");
    ctx.fillStyle = "#e9c46a";
    ctx.beginPath(); ctx.ellipse(0, -97, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -102, 15, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
    circle(ctx, -5, -86, 2, "#333333"); circle(ctx, 6, -86, 2, "#333333");
    ctx.strokeStyle = "#a05c2c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(1, -80, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    circle(ctx, -11, -80, 3.6, "rgba(244,140,140,0.7)");
    circle(ctx, 13, -80, 3.6, "rgba(244,140,140,0.7)");
    // Left arm resting, right arm holding the watering can out over the bed.
    ctx.strokeStyle = "#f2c49b"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-15, -66); ctx.lineTo(-27, -42); ctx.stroke();
    var tilt = watering ? -0.5 : -0.12;
    ctx.beginPath(); ctx.moveTo(15, -66); ctx.lineTo(34, -52); ctx.stroke();
    ctx.save(); ctx.translate(46, -46); ctx.rotate(tilt);
    // Watering can: body, spout with rose head, handle.
    ctx.fillStyle = "#14919b";
    rr(ctx, -17, -16, 34, 30, 7); ctx.fill();
    ctx.fillStyle = "#0f7480"; rr(ctx, -17, -16, 34, 8, 6); ctx.fill();
    ctx.strokeStyle = "#0f7480"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -18, 13, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#14919b"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-36, -18); ctx.stroke();
    ctx.fillStyle = "#0f7480";
    ctx.beginPath(); ctx.ellipse(-40, -20, 8, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    text(ctx, "💧", 0, 0, 15, "#dff6ff", "center");
    ctx.restore();
    if (watering) {
      ctx.fillStyle = "rgba(110,200,255,0.9)";
      for (var d = 0; d < 16; d++) {
        var dx = -34 - PB.speckle(d * 3 + Math.floor(state.time * 8)) * 46;
        var dy = -58 + ((d * 13 + state.time * 90) % 44);
        ctx.fillRect(dx, dy, 2.6, 6);
      }
    }
    ctx.restore();
  }

  function drawWellAndCrate(ctx, state) {
    // Stone well, top right of the garden: click to refill the can.
    var x = 848, y = 128;
    ctx.fillStyle = "#9aa3a8"; rr(ctx, x - 26, y - 18, 52, 34, 6); ctx.fill();
    ctx.fillStyle = "#7d878d"; rr(ctx, x - 26, y - 18, 52, 9, 5); ctx.fill();
    ctx.fillStyle = "#3d7ea6";
    ctx.beginPath(); ctx.ellipse(x, y - 16, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a4a21"; ctx.fillRect(x - 28, y - 52, 6, 38); ctx.fillRect(x + 22, y - 52, 6, 38);
    ctx.fillStyle = "#b5542d";
    ctx.beginPath(); ctx.moveTo(x - 34, y - 50); ctx.lineTo(x, y - 70); ctx.lineTo(x + 34, y - 50); ctx.closePath(); ctx.fill();
    text(ctx, "WELL", x, y + 26, 11, "#ffffff", "center", "800");
    PB.zones.push({ x: x - 34, y: y - 72, w: 68, h: 104, action: "well" });
    // Market crate of harvested produce, bottom left.
    var cx = 44, cy = 548;
    ctx.fillStyle = "#a06a33"; rr(ctx, cx, cy, 86, 34, 5); ctx.fill();
    ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 3;
    ctx.strokeRect(cx + 3, cy + 3, 80, 28);
    var shown = 0;
    PB.CROPS.forEach(function (crop) {
      if (state.harvest[crop.id] > 0 && shown < 5) {
        circle(ctx, cx + 16 + shown * 15, cy - 2, 8, crop.fruit);
        shown++;
      }
    });
    text(ctx, "market crate", cx + 43, cy + 17, 11, "#fff3d6", "center", "700");
  }

  function drawWeather(ctx, state) {
    if (state.weather === "rain") {
      ctx.strokeStyle = "rgba(150,205,255,0.75)"; ctx.lineWidth = 2;
      for (var i = 0; i < 90; i++) {
        var x = PB.speckle(i * 7 + Math.floor(state.time * 3)) * 920;
        var y = (PB.speckle(i * 13) * 560 + state.time * 260) % 580;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke();
      }
    }
    if (PB.seasonOf(state).id === "winter") {
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (var s = 0; s < 60; s++) {
        var sx = PB.speckle(s * 11) * 920;
        var sy = (PB.speckle(s * 17) * 560 + state.time * 34) % 580;
        ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Butterflies on fine days.
    if (state.weather === "sunny") {
      for (var b = 0; b < 3; b++) {
        var bx = 180 + b * 260 + Math.sin(state.time * 0.7 + b * 2) * 46;
        var by = 210 + b * 90 + Math.cos(state.time * 1.1 + b) * 20;
        var flap = Math.abs(Math.sin(state.time * 9 + b)) * 7 + 3;
        ctx.fillStyle = ["#ef7fae", "#ffb703", "#7ecbf2"][b];
        ctx.beginPath(); ctx.ellipse(bx - flap / 2, by, flap, 5, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bx + flap / 2, by, flap, 5, 0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(0,0,0,0.16)"; rr(ctx, x + 3, y + 4, w, h, 14); ctx.fill();
    ctx.fillStyle = "#fff8e6"; rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 14); ctx.stroke();
  }

  function drawTopBar(ctx, state, season) {
    ctx.fillStyle = "#2e4a26"; ctx.fillRect(0, 0, PB.W, 60);
    ctx.fillStyle = "#3d6033"; ctx.fillRect(0, 56, PB.W, 4);
    text(ctx, "🌻 Petalbrook Vale", 22, 30, 27, "#fff3d6", "left", "800");
    var weatherIcon = state.weather === "rain" ? "🌧 Rain" : state.weather === "cloudy" ? "⛅ Cloudy" : "☀ Sunny";
    text(ctx, season.icon + " " + season.name + " · Day " + PB.dayOfSeason(state) + " of " + PB.DAYS_PER_SEASON +
      "  (year day " + (state.dayIndex + 1) + "/" + PB.totalDays() + ")   " + weatherIcon,
      356, 30, 18, "#eaf5d8", "left", "700");
    text(ctx, "🪙 " + state.coins + " coins    ★ " + state.score, 830, 30, 18, "#ffe45e", "left", "800");
    var buttons = [
      { label: "End Day ⏭ (N)", action: "endDay", x: 1046, w: 118 },
      { label: "? Help", action: "help", x: 1172, w: 88 }
    ];
    buttons.forEach(function (b) {
      ctx.fillStyle = "#f2c14e"; rr(ctx, b.x, 12, b.w, 36, 10); ctx.fill();
      text(ctx, b.label, b.x + b.w / 2, 31, 15, "#4a3419", "center", "800");
      PB.zones.push({ x: b.x, y: 12, w: b.w, h: 36, action: b.action });
    });
  }

  // Right-hand panel: season calendar, seed + harvest inventory, goal.
  function drawSidePanel(ctx, state) {
    var x = 916, y = 72, w = 348;
    panel(ctx, x, y, w, 512);
    text(ctx, "📅 Season Calendar", x + 18, y + 26, 21, "#4a3419", "left", "800");
    PB.SEASONS.forEach(function (season, si) {
      var ry = y + 50 + si * 34;
      var current = Math.floor(state.dayIndex / PB.DAYS_PER_SEASON) === si;
      if (current) { ctx.fillStyle = "#fdeec3"; rr(ctx, x + 10, ry - 16, w - 20, 34, 9); ctx.fill(); }
      text(ctx, season.icon + " " + season.name, x + 18, ry + 1, 15, "#4a3419", "left", current ? "800" : "600");
      for (var d = 0; d < PB.DAYS_PER_SEASON; d++) {
        var dayNum = si * PB.DAYS_PER_SEASON + d;
        var cx = x + 138 + d * 29, cy = ry + 1;
        var fill = dayNum < state.dayIndex ? "#8fce7a" : dayNum === state.dayIndex ? "#ffb703" : "#ffffff";
        circle(ctx, cx, cy, 12, fill);
        ctx.strokeStyle = dayNum === state.dayIndex ? "#c7512c" : "#c9a86a";
        ctx.lineWidth = dayNum === state.dayIndex ? 3 : 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.stroke();
        text(ctx, String(d + 1), cx, cy + 1, 12, "#4a3419", "center", "800");
      }
    });

    var iy = y + 196;
    text(ctx, "🌱 Seed Inventory", x + 18, iy, 17, "#4a3419", "left", "800");
    text(ctx, "🧺 Harvest Basket", x + 184, iy, 17, "#4a3419", "left", "800");
    PB.CROPS.forEach(function (crop, i) {
      var ry = iy + 24 + i * 25;
      circle(ctx, x + 28, ry, 8, crop.fruit);
      text(ctx, crop.name, x + 42, ry + 1, 13.5, "#4a3419", "left", "600");
      text(ctx, "×" + state.seeds[crop.id], x + 158, ry + 1, 14, "#2e6b30", "right", "800");
      circle(ctx, x + 194, ry, 8, crop.fruit);
      text(ctx, crop.name, x + 208, ry + 1, 13.5, "#4a3419", "left", "600");
      text(ctx, "×" + state.harvest[crop.id], x + 330, ry + 1, 14, "#b5542d", "right", "800");
    });
    // Sell button.
    var sy = iy + 182;
    ctx.fillStyle = "#57a84b"; rr(ctx, x + 18, sy, w - 36, 36, 10); ctx.fill();
    text(ctx, "Sell harvest at market (M)", x + w / 2, sy + 19, 16, "#ffffff", "center", "800");
    PB.zones.push({ x: x + 18, y: sy, w: w - 36, h: 36, action: "sell" });

    // Year goal progress.
    var gy = sy + 52;
    text(ctx, "🏆 Year goal: earn " + PB.GOAL_COINS + "c · harvest " + PB.GOAL_HARVEST, x + 18, gy, 14.5, "#4a3419", "left", "800");
    progressBar(ctx, x + 18, gy + 14, w - 36, state.earned / PB.GOAL_COINS, "#ffb703", state.earned + "/" + PB.GOAL_COINS + " coins earned");
    progressBar(ctx, x + 18, gy + 40, w - 36, state.harvestedTotal / PB.GOAL_HARVEST, "#57a84b", state.harvestedTotal + "/" + PB.GOAL_HARVEST + " crops harvested");
  }

  function progressBar(ctx, x, y, w, frac, color, label) {
    ctx.fillStyle = "#e8dcc0"; rr(ctx, x, y, w, 17, 8); ctx.fill();
    ctx.fillStyle = color;
    if (frac > 0) { rr(ctx, x, y, Math.max(17, w * Math.min(1, frac)), 17, 8); ctx.fill(); }
    text(ctx, label, x + w / 2, y + 9, 12, "#4a3419", "center", "800");
  }

  var TOOLS = [
    { id: "plant", label: "Plant", icon: "🌱", key: "1-6" },
    { id: "water", label: "Water", icon: "💧", key: "Q" },
    { id: "harvest", label: "Harvest", icon: "🧺", key: "E" },
    { id: "hoe", label: "Hoe", icon: "⛏", key: "H" }
  ];

  function drawToolbar(ctx, state) {
    var y = 596;
    ctx.fillStyle = "rgba(46,74,38,0.92)"; rr(ctx, 14, y, 1252, 112, 14); ctx.fill();
    TOOLS.forEach(function (tool, i) {
      var x = 28 + i * 104;
      var active = state.tool === tool.id;
      ctx.fillStyle = active ? "#ffe45e" : "#fff8e6";
      rr(ctx, x, y + 14, 94, 62, 11); ctx.fill();
      if (active) { ctx.strokeStyle = "#c7512c"; ctx.lineWidth = 3; rr(ctx, x, y + 14, 94, 62, 11); ctx.stroke(); }
      text(ctx, tool.icon, x + 47, y + 36, 26, "#4a3419", "center");
      text(ctx, tool.label + " (" + tool.key + ")", x + 47, y + 64, 13, "#4a3419", "center", "800");
      if (tool.id === "water") {
        for (var d = 0; d < PB.CAN_CAPACITY; d++) {
          circle(ctx, x + 22 + d * 10.5, y + 88, 4, d < state.canWater ? "#6ec8ff" : "rgba(255,255,255,0.3)");
        }
        text(ctx, "can", x + 47, y + 101, 10.5, "#eaf5d8", "center", "700");
      }
      PB.zones.push({ x: x, y: y + 14, w: 94, h: 62, action: "tool", tool: tool.id });
    });
    // Seed packets: click to select, + buys one more.
    PB.CROPS.forEach(function (crop, i) {
      var x = 456 + i * 134;
      var active = state.tool === "plant" && state.selectedSeed === crop.id;
      var inSeason = crop.seasons.indexOf(PB.seasonOf(state).id) >= 0;
      ctx.fillStyle = active ? "#fff3c4" : "#fff8e6";
      rr(ctx, x, y + 12, 124, 88, 11); ctx.fill();
      ctx.strokeStyle = active ? "#c7512c" : inSeason ? "#57a84b" : "#c9a86a";
      ctx.lineWidth = active ? 3.5 : 2;
      rr(ctx, x, y + 12, 124, 88, 11); ctx.stroke();
      circle(ctx, x + 24, y + 38, 14, crop.fruit);
      circle(ctx, x + 19, y + 33, 4.5, "rgba(255,255,255,0.65)");
      text(ctx, crop.name, x + 42, y + 30, 12.5, "#4a3419", "left", "800");
      text(ctx, (i + 1) + " · " + crop.growDays + "d · sell " + crop.sell + "c", x + 42, y + 49, 11.5, "#7a5c33", "left", "600");
      text(ctx, crop.seasons.map(function (s) { return s.slice(0, 3); }).join(" · ") + (inSeason ? " ✓" : ""), x + 12, y + 72, 12, inSeason ? "#2e6b30" : "#9a7b4f", "left", "700");
      text(ctx, "seeds ×" + state.seeds[crop.id], x + 12, y + 90, 12.5, "#4a3419", "left", "800");
      ctx.fillStyle = "#57a84b"; rr(ctx, x + 82, y + 76, 34, 20, 7); ctx.fill();
      text(ctx, "+ " + crop.seedCost + "c", x + 99, y + 87, 12, "#ffffff", "center", "800");
      PB.zones.push({ x: x + 82, y: y + 76, w: 34, h: 20, action: "buy", crop: crop.id });
      PB.zones.push({ x: x, y: y + 12, w: 124, h: 62, action: "seed", crop: crop.id });
    });
  }

  function drawMessage(ctx, state) {
    ctx.fillStyle = "rgba(255,248,230,0.94)";
    rr(ctx, 148, 548, 752, 38, 12); ctx.fill();
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 1.5; rr(ctx, 148, 548, 752, 38, 12); ctx.stroke();
    text(ctx, state.message, 524, 568, 16, "#4a3419", "center", "700");
  }

  function overlayPanel(ctx, title, lines, footer) {
    ctx.fillStyle = "rgba(30,48,28,0.45)"; ctx.fillRect(0, 0, PB.W, PB.H);
    panel(ctx, 290, 128, 700, 392);
    text(ctx, title, 640, 182, 40, "#2e4a26", "center", "800");
    lines.forEach(function (line, i) {
      text(ctx, line, 640, 240 + i * 34, 19, "#4a3419", "center", "600");
    });
    ctx.fillStyle = "#57a84b"; rr(ctx, 490, 440, 300, 52, 13); ctx.fill();
    text(ctx, footer, 640, 467, 20, "#ffffff", "center", "800");
    PB.zones.push({ x: 490, y: 440, w: 300, h: 52, action: "overlay" });
  }

  function drawOverlay(ctx, state) {
    if (state.mode === "title") {
      overlayPanel(ctx, "🌻 Petalbrook Vale 🌻", [
        "Tend four raised beds through spring, summer,",
        "autumn and winter — 28 days in the vale.",
        "Plant seeds, carry your watering can to each bed,",
        "harvest ripe crops and sell them at market.",
        "Goal: earn " + PB.GOAL_COINS + " coins and harvest " + PB.GOAL_HARVEST + " crops in one year!",
        "Mouse or WASD + Enter · N ends the day · ? for help"
      ], "▶  Start gardening");
    } else if (state.mode === "help") {
      overlayPanel(ctx, "How to garden", [
        "Click a bed (or WASD + Enter) to use the chosen tool.",
        "1-6 pick a seed packet · + buys a seed · Q watering can",
        "E harvest basket · H hoe weeds · click the well to refill.",
        "Watered crops grow overnight; in-season crops grow fastest.",
        "Rain waters every bed. Weeds slow growth — hoe them!",
        "M sells the harvest · N ends the day · P pauses · R restarts"
      ], "Back to the garden");
    } else if (state.mode === "pause") {
      overlayPanel(ctx, "Paused", ["The vale waits for you.", "", "Coins: " + state.coins + " · Harvested: " + state.harvestedTotal, "", "", ""], "Resume (P)");
    } else if (state.mode === "win") {
      overlayPanel(ctx, "🏆 Harvest Festival! 🏆", [
        "You earned " + state.earned + " coins and harvested " + state.harvestedTotal + " crops.",
        "Petalbrook Vale blooms because of you!",
        "Final score: " + state.score,
        "Coins in purse: " + state.coins,
        "",
        "Thank you for gardening through all four seasons."
      ], "Garden again (R)");
    } else if (state.mode === "done") {
      overlayPanel(ctx, "The year is over", [
        "You earned " + state.earned + " of " + PB.GOAL_COINS + " coins and harvested " +
          state.harvestedTotal + " of " + PB.GOAL_HARVEST + " crops.",
        "Final score: " + state.score,
        "",
        "Plant in-season, water daily, and sell often next year!",
        "",
        ""
      ], "Try another year (R)");
    }
    // New-day banner flash.
    var since = state.time - state.dayBannerAt;
    if (state.mode === "play" && since < 1.6) {
      var season = PB.seasonOf(state);
      ctx.fillStyle = "rgba(46,74,38," + Math.max(0, 0.82 - since * 0.45) + ")";
      rr(ctx, 330, 84, 420, 46, 14); ctx.fill();
      text(ctx, season.icon + " " + season.name + " — Day " + PB.dayOfSeason(state), 540, 108, 24, "#fff3d6", "center", "800");
    }
  }

  PB.render = function (ctx, state) {
    PB.zones = [];
    var season = PB.seasonOf(state);
    drawSkyAndVale(ctx, state, season);
    drawBeds(ctx, state);
    drawWellAndCrate(ctx, state);
    drawGardener(ctx, state);
    drawWeather(ctx, state);
    drawTopBar(ctx, state, season);
    drawSidePanel(ctx, state);
    drawMessage(ctx, state);
    drawToolbar(ctx, state);
    drawOverlay(ctx, state);
  };
})();
