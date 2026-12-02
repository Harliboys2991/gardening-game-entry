// Petalbrook Vale — staged scenes for screenshots, built with the game's own state.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});

  function plant(state, index, cropId, growth, watered) {
    var plot = state.plots[index];
    plot.crop = cropId;
    plot.growth = growth;
    plot.watered = !!watered;
    plot.weed = false;
  }

  function stock(state, seeds, harvest, coins, earned, harvested, score) {
    Object.keys(seeds).forEach(function (k) { state.seeds[k] = seeds[k]; });
    Object.keys(harvest).forEach(function (k) { state.harvest[k] = harvest[k]; });
    state.coins = coins; state.earned = earned;
    state.harvestedTotal = harvested; state.score = score;
  }

  // Cover: high summer, every bed full, crops at all five stages,
  // gardener watering with the can in hand, full inventories.
  function stageSummer(state) {
    state.mode = "play";
    state.dayIndex = 10; // Summer, day 4
    state.weather = "sunny";
    var plan = [
      ["tomato", 4], ["melon", 3], ["pepper", 2], ["tomato", 1], ["melon", 4], ["pepper", 4],
      ["pea", 3], ["tomato", 2], ["melon", 1], ["pepper", 3], ["carrot", 4], ["tomato", 4],
      ["melon", 2], ["pepper", 4], ["tomato", 3], ["kale", 2], ["melon", 0], ["pepper", 1],
      ["carrot", 2], ["tomato", 4], ["pea", 4], ["melon", 3], ["pepper", 2], ["tomato", 0]
    ];
    plan.forEach(function (p, i) {
      var crop = PB.cropById(p[0]);
      var growth = p[1] === 4 ? crop.growDays : (p[1] / 4) * crop.growDays + 0.01;
      plant(state, i, p[0], growth, i % 3 !== 0);
    });
    state.plots[17].weed = true;
    stock(state,
      { pea: 4, carrot: 3, tomato: 5, pepper: 4, kale: 2, melon: 3 },
      { pea: 3, carrot: 2, tomato: 5, pepper: 3, kale: 0, melon: 2 },
      186, 264, 21, 842);
    state.tool = "water";
    state.selectedSeed = "tomato";
    state.selectedPlot = 7;
    state.canWater = 4;
    state.wateringAt = state.time;
    state.message = "Summer in full bloom — water daily, harvest the ripe beds!";
  }

  function stageSpringTitle(state) {
    state.mode = "title";
    state.dayIndex = 1; // Spring, day 2
    state.weather = "sunny";
    var plan = [
      ["pea", 1], ["carrot", 0], ["pea", 2], null, ["carrot", 1], null,
      ["kale", 0], ["pea", 0], null, ["carrot", 2], null, ["pea", 1],
      null, null, ["carrot", 0], null, null, null,
      null, ["pea", 0], null, null, null, null
    ];
    plan.forEach(function (p, i) {
      if (!p) return;
      var crop = PB.cropById(p[0]);
      plant(state, i, p[0], p[1] === 0 ? 0 : (p[1] / 4) * crop.growDays + 0.01, i % 2 === 0);
    });
    stock(state,
      { pea: 6, carrot: 5, tomato: 4, pepper: 2, kale: 3, melon: 1 },
      { pea: 0, carrot: 0, tomato: 0, pepper: 0, kale: 0, melon: 0 },
      60, 0, 0, 0);
    state.tool = "plant";
    state.selectedSeed = "pea";
    state.selectedPlot = 3;
    state.message = "Spring planting: Petal Peas and Moon Carrots love this season.";
  }

  function stageAutumnRain(state) {
    state.mode = "play";
    state.dayIndex = 17; // Autumn, day 4
    state.weather = "rain";
    var plan = [
      ["pepper", 4], ["kale", 3], ["carrot", 4], ["pea", 2], ["pepper", 3], ["kale", 4],
      ["carrot", 2], ["pea", 4], ["kale", 1], ["pepper", 2], ["carrot", 3], ["pea", 3],
      ["kale", 2], ["pepper", 4], ["pea", 1], ["carrot", 4], ["kale", 0], ["pepper", 0],
      ["pea", 3], ["carrot", 1], ["kale", 4], ["pepper", 1], ["pea", 4], ["carrot", 2]
    ];
    plan.forEach(function (p, i) {
      var crop = PB.cropById(p[0]);
      var growth = p[1] === 4 ? crop.growDays : (p[1] / 4) * crop.growDays + 0.01;
      plant(state, i, p[0], growth, true);
    });
    stock(state,
      { pea: 3, carrot: 4, tomato: 1, pepper: 3, kale: 5, melon: 0 },
      { pea: 4, carrot: 3, tomato: 2, pepper: 5, kale: 4, melon: 1 },
      248, 392, 33, 1210);
    state.tool = "harvest";
    state.selectedSeed = "kale";
    state.selectedPlot = 5;
    state.canWater = PB.CAN_CAPACITY;
    state.message = "Autumn rain waters every bed — Frost Kale is thriving!";
  }

  function stageWin(state) {
    stageSummer(state);
    state.mode = "win";
    state.dayIndex = 24; // Winter, day 4 — goal reached early
    state.weather = "cloudy";
    stock(state,
      { pea: 2, carrot: 2, tomato: 2, pepper: 2, kale: 4, melon: 1 },
      { pea: 2, carrot: 2, tomato: 3, pepper: 3, kale: 5, melon: 2 },
      412, 538, 44, 1690);
    state.message = "Harvest Festival — the vale blooms because of you!";
  }

  PB.applyShot = function (state, name) {
    if (name === "play" || name === "cover") stageSummer(state);
    else if (name === "start") stageSpringTitle(state);
    else if (name === "autumn") stageAutumnRain(state);
    else if (name === "win" || name === "end") stageWin(state);
    else return false;
    return true;
  };
})();
