// Petalbrook Vale — garden state and the day-by-day simulation.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});

  function emptyPlot() {
    return { crop: null, growth: 0, watered: false, weed: false, sparkle: 0 };
  }

  PB.newGame = function () {
    var plots = [];
    for (var i = 0; i < PB.COLS * PB.ROWS; i++) plots.push(emptyPlot());
    var seeds = {}, harvest = {};
    PB.CROPS.forEach(function (c) { seeds[c.id] = 0; harvest[c.id] = 0; });
    seeds.pea = 6; seeds.carrot = 5; seeds.tomato = 4; seeds.kale = 3;
    return {
      mode: "title",            // title | play | help | pause | win | done
      dayIndex: 0,              // 0 .. 27 across the four seasons
      coins: 60,
      earned: 0,
      harvestedTotal: 0,
      score: 0,
      plots: plots,
      seeds: seeds,
      harvest: harvest,
      tool: "plant",            // plant | water | harvest | hoe
      selectedSeed: "pea",
      selectedPlot: 7,
      hoverPlot: -1,
      canWater: PB.CAN_CAPACITY,
      weather: "sunny",         // sunny | rain | cloudy
      message: "Plant seeds, water them daily, and harvest before the year ends!",
      messageAt: 0,
      wateringAt: -10,
      dayBannerAt: -10,
      time: 0,
      rngState: 20261201
    };
  };

  PB.seasonOf = function (state) {
    return PB.SEASONS[Math.min(3, Math.floor(state.dayIndex / PB.DAYS_PER_SEASON))];
  };
  PB.dayOfSeason = function (state) { return (state.dayIndex % PB.DAYS_PER_SEASON) + 1; };
  PB.totalDays = function () { return PB.DAYS_PER_SEASON * 4; };

  function rand(state) {
    state.rngState = (state.rngState * 1103515245 + 12345) % 2147483648;
    return state.rngState / 2147483648;
  }
  PB.rand = rand;

  PB.stageOf = function (plot) {
    if (!plot.crop) return -1;
    var crop = PB.cropById(plot.crop);
    if (plot.growth >= crop.growDays) return 4;
    return Math.min(3, Math.floor((plot.growth / crop.growDays) * 4));
  };
  PB.isRipe = function (plot) { return PB.stageOf(plot) === 4; };

  function say(state, text) { state.message = text; state.messageAt = state.time; }

  PB.plantAt = function (state, index) {
    var plot = state.plots[index];
    var crop = PB.cropById(state.selectedSeed);
    if (plot.crop) { say(state, "That bed is already growing " + PB.cropById(plot.crop).name + "."); PB.sound.error(); return false; }
    if (plot.weed) { say(state, "Clear the weeds first with the hoe (H)."); PB.sound.error(); return false; }
    if (state.seeds[crop.id] <= 0) { say(state, "No " + crop.name + " seeds left — buy more with the + button."); PB.sound.error(); return false; }
    state.seeds[crop.id]--;
    plot.crop = crop.id;
    plot.growth = 0;
    plot.sparkle = 1;
    var inSeason = crop.seasons.indexOf(PB.seasonOf(state).id) >= 0;
    say(state, "Planted " + crop.name + (inSeason ? " — perfect season for it!" : " — it prefers " + crop.seasons.join("/") + ", so it grows slowly now."));
    PB.sound.plant();
    return true;
  };

  PB.waterAt = function (state, index) {
    var plot = state.plots[index];
    if (state.canWater <= 0) { say(state, "The watering can is empty — click the well to refill it."); PB.sound.error(); return false; }
    if (plot.watered) { say(state, "That soil is already damp and happy."); return false; }
    state.canWater--;
    plot.watered = true;
    state.wateringAt = state.time;
    say(state, plot.crop ? "Watered the " + PB.cropById(plot.crop).name + ". Can: " + state.canWater + "/" + PB.CAN_CAPACITY + "." : "Watered the empty bed. Plant something soon!");
    PB.sound.water();
    return true;
  };

  PB.harvestAt = function (state, index) {
    var plot = state.plots[index];
    if (!plot.crop) { say(state, "Nothing to harvest there yet."); PB.sound.error(); return false; }
    if (!PB.isRipe(plot)) { say(state, PB.cropById(plot.crop).name + " is still " + PB.STAGE_NAMES[PB.stageOf(plot)].toLowerCase() + " — keep watering."); PB.sound.error(); return false; }
    var crop = PB.cropById(plot.crop);
    state.harvest[crop.id]++;
    state.harvestedTotal++;
    state.score += crop.sell;
    plot.crop = null; plot.growth = 0; plot.sparkle = 1;
    say(state, "Harvested " + crop.name + "! Press M to sell your basket at market.");
    PB.sound.harvest();
    return true;
  };

  PB.hoeAt = function (state, index) {
    var plot = state.plots[index];
    if (plot.weed) {
      plot.weed = false; plot.sparkle = 1; state.score += 2;
      say(state, "Weeds cleared. The bed can breathe again.");
      PB.sound.plant();
      return true;
    }
    say(state, "No weeds there — this bed is tidy.");
    return false;
  };

  PB.applyTool = function (state, index) {
    if (state.mode !== "play") return false;
    state.selectedPlot = index;
    if (state.tool === "plant") return PB.plantAt(state, index);
    if (state.tool === "water") return PB.waterAt(state, index);
    if (state.tool === "harvest") return PB.harvestAt(state, index);
    return PB.hoeAt(state, index);
  };

  PB.buySeed = function (state, cropId) {
    var crop = PB.cropById(cropId);
    if (state.coins < crop.seedCost) { say(state, "Not enough coins for " + crop.name + " seed (" + crop.seedCost + "c). Sell a harvest first!"); PB.sound.error(); return false; }
    state.coins -= crop.seedCost;
    state.seeds[cropId]++;
    state.selectedSeed = cropId;
    state.tool = "plant";
    say(state, "Bought 1 " + crop.name + " seed for " + crop.seedCost + " coins.");
    PB.sound.coin();
    return true;
  };

  PB.sellHarvest = function (state) {
    var total = 0, count = 0;
    PB.CROPS.forEach(function (c) {
      total += state.harvest[c.id] * c.sell;
      count += state.harvest[c.id];
      state.harvest[c.id] = 0;
    });
    if (count === 0) { say(state, "Your harvest basket is empty — harvest ripe crops first."); PB.sound.error(); return false; }
    state.coins += total;
    state.earned += total;
    state.score += total;
    say(state, "Sold " + count + " crops at market for " + total + " coins!");
    PB.sound.coin();
    PB.checkGoal(state);
    return true;
  };

  PB.refillCan = function (state) {
    state.canWater = PB.CAN_CAPACITY;
    state.tool = "water";
    say(state, "Watering can refilled at the well. Splash away!");
    PB.sound.water();
  };

  PB.checkGoal = function (state) {
    if (state.mode === "play" && state.earned >= PB.GOAL_COINS && state.harvestedTotal >= PB.GOAL_HARVEST) {
      state.mode = "win";
      PB.sound.win();
      return true;
    }
    return false;
  };

  // End the day: watered crops grow, soil dries, weather and weeds roll in.
  PB.endDay = function (state) {
    if (state.mode !== "play") return false;
    var season = PB.seasonOf(state);
    var grew = 0, ripened = 0;
    state.plots.forEach(function (plot) {
      if (plot.crop && plot.watered && !PB.isRipe(plot)) {
        var crop = PB.cropById(plot.crop);
        var inSeason = crop.seasons.indexOf(season.id) >= 0;
        var step = inSeason ? 1 : 0.5;
        if (plot.weed) step *= 0.5;
        plot.growth = Math.min(crop.growDays, plot.growth + step);
        grew++;
        if (PB.isRipe(plot)) ripened++;
      }
      plot.watered = false;
    });
    state.dayIndex++;
    state.dayBannerAt = state.time;
    if (state.dayIndex >= PB.totalDays()) {
      state.mode = PB.checkGoal(state) ? "win" : "done";
      if (state.mode === "done") say(state, "The year is over. Press R to garden again.");
      return true;
    }
    var roll = rand(state);
    state.weather = roll < 0.28 ? "rain" : roll < 0.55 ? "cloudy" : "sunny";
    if (state.weather === "rain") {
      state.plots.forEach(function (p) { p.watered = true; });
      state.canWater = PB.CAN_CAPACITY;
    }
    // A couple of weeds sneak in overnight.
    for (var i = 0; i < 2; i++) {
      if (rand(state) < 0.55) {
        var idx = Math.floor(rand(state) * state.plots.length);
        if (!state.plots[idx].weed) state.plots[idx].weed = true;
      }
    }
    var now = PB.seasonOf(state);
    var note = state.weather === "rain" ? "Rain overnight — every bed is watered!" :
      ripened > 0 ? ripened + " crop(s) ripened overnight. Harvest time!" :
      grew > 0 ? grew + " crop(s) grew overnight." : "A quiet night in the vale.";
    say(state, now.name + ", day " + PB.dayOfSeason(state) + ". " + note);
    PB.sound.day();
    PB.checkGoal(state);
    return true;
  };

  PB.plotRect = function (index) {
    var col = index % PB.COLS, row = Math.floor(index / PB.COLS);
    return {
      x: PB.BED_X + col * (PB.PLOT_W + PB.PLOT_GAP_X) + (col >= 3 ? 18 : 0),
      y: PB.BED_Y + row * (PB.PLOT_H + PB.PLOT_GAP_Y) + (row >= 2 ? 14 : 0),
      w: PB.PLOT_W, h: PB.PLOT_H, col: col, row: row
    };
  };
})();
