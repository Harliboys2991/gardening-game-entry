// Petalbrook Vale — crop catalogue, seasons and layout constants.
(function () {
  "use strict";
  var PB = (window.PB = window.PB || {});

  PB.W = 1280;
  PB.H = 720;
  PB.COLS = 6;
  PB.ROWS = 4;
  PB.DAYS_PER_SEASON = 7;
  PB.GOAL_COINS = 500;
  PB.GOAL_HARVEST = 40;
  PB.CAN_CAPACITY = 6;

  // Garden geometry: four raised beds, each holding 3 x 2 plots.
  PB.BED_X = 36;
  PB.BED_Y = 146;
  PB.PLOT_W = 118;
  PB.PLOT_H = 84;
  PB.PLOT_GAP_X = 14;
  PB.PLOT_GAP_Y = 12;

  PB.SEASONS = [
    { id: "spring", name: "Spring", icon: "✿", sky: ["#a8dcf5", "#e8f7df"], hill: "#8fce7a", grass: "#79bd5e", leaf: "#57a84b", accent: "#ef7fae" },
    { id: "summer", name: "Summer", icon: "☀", sky: ["#7ecbf2", "#eaf9d8"], hill: "#6fbf63", grass: "#5cab4c", leaf: "#3f9142", accent: "#ffb703" },
    { id: "autumn", name: "Autumn", icon: "🍂", sky: ["#f6c98b", "#fdeeda"], hill: "#c98f4e", grass: "#a9a24e", leaf: "#d97b2f", accent: "#c7512c" },
    { id: "winter", name: "Winter", icon: "❄", sky: ["#b9d4ea", "#f4f9fc"], hill: "#dbe9f2", grass: "#cfe0d8", leaf: "#7fa8a0", accent: "#5b8fb9" }
  ];

  // growDays: watered days from seed to ripe. seasons: where it thrives.
  PB.CROPS = [
    { id: "pea",    name: "Petal Pea",    seedCost: 4,  sell: 14, growDays: 3, seasons: ["spring", "autumn"], fruit: "#7ed957", flower: "#f6a5c0", leaf: "#3e9b4f" },
    { id: "carrot", name: "Moon Carrot",  seedCost: 5,  sell: 18, growDays: 4, seasons: ["spring", "autumn"], fruit: "#ff8c42", flower: "#ffffff", leaf: "#4caf50" },
    { id: "tomato", name: "Sun Tomato",   seedCost: 7,  sell: 30, growDays: 4, seasons: ["summer"],           fruit: "#e63946", flower: "#ffd166", leaf: "#2e7d32" },
    { id: "pepper", name: "Ember Pepper", seedCost: 8,  sell: 36, growDays: 5, seasons: ["summer", "autumn"], fruit: "#f4841f", flower: "#fff3b0", leaf: "#388e3c" },
    { id: "kale",   name: "Frost Kale",   seedCost: 6,  sell: 26, growDays: 4, seasons: ["autumn", "winter"], fruit: "#4cc9a8", flower: "#e0fbfc", leaf: "#2a9d8f" },
    { id: "melon",  name: "Star Melon",   seedCost: 12, sell: 64, growDays: 6, seasons: ["summer"],           fruit: "#ffd60a", flower: "#ffafcc", leaf: "#43aa5b" }
  ];

  PB.cropById = function (id) {
    for (var i = 0; i < PB.CROPS.length; i++) if (PB.CROPS[i].id === id) return PB.CROPS[i];
    return null;
  };

  PB.STAGE_NAMES = ["Seed", "Sprout", "Young", "Budding", "Ripe!"];

  // Deterministic speckle so the meadow looks the same in every render.
  PB.speckle = function (seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
})();
